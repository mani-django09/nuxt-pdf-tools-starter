// All functions here run in the browser only. Call them from event handlers,
// never during SSR. Heavy libraries are imported lazily.

export interface OutFile { name: string, blob: Blob }

export function baseName(name: string) {
  return name.replace(/\.[^.]+$/, '')
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

function pdfBlob(bytes: Uint8Array) {
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

async function loadPdfLib() {
  return await import('pdf-lib')
}

async function loadPdfjs() {
  const pdfjs = await import('pdfjs-dist')
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  pdfjs.GlobalWorkerOptions.workerSrc = worker
  return pdfjs
}

/** Merge several PDFs, in the given order, into one. */
export async function mergePdfs(files: File[]): Promise<Blob> {
  const { PDFDocument } = await loadPdfLib()
  const out = await PDFDocument.create()
  for (const file of files) {
    const src = await PDFDocument.load(await file.arrayBuffer())
    const pages = await out.copyPages(src, src.getPageIndices())
    pages.forEach(p => out.addPage(p))
  }
  return pdfBlob(await out.save())
}

/**
 * Parse "1-3, 5, 8-" into zero-based page index groups.
 * Each comma separated part becomes one output file.
 */
export function parseRanges(input: string, total: number): number[][] {
  const groups: number[][] = []
  for (const raw of input.split(',')) {
    const part = raw.trim()
    if (!part) continue
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/)
    let from: number
    let to: number
    if (m) {
      from = m[1] ? parseInt(m[1], 10) : 1
      to = m[2] ? parseInt(m[2], 10) : total
    } else if (/^\d+$/.test(part)) {
      from = to = parseInt(part, 10)
    } else {
      throw new Error(`Cannot read "${part}". Use values like 1-3, 5, 8-`)
    }
    if (from < 1 || to > total || from > to) {
      throw new Error(`Range "${part}" is outside 1-${total}`)
    }
    const g: number[] = []
    for (let i = from; i <= to; i++) g.push(i - 1)
    groups.push(g)
  }
  if (!groups.length) throw new Error('Enter at least one page or range')
  return groups
}

export async function getPageCount(file: File): Promise<number> {
  const { PDFDocument } = await loadPdfLib()
  const doc = await PDFDocument.load(await file.arrayBuffer())
  return doc.getPageCount()
}

/** Split a PDF. `ranges` null = one file per page. */
export async function splitPdf(file: File, ranges: string | null): Promise<OutFile[]> {
  const { PDFDocument } = await loadPdfLib()
  const src = await PDFDocument.load(await file.arrayBuffer())
  const total = src.getPageCount()
  const groups = ranges ? parseRanges(ranges, total) : src.getPageIndices().map(i => [i])
  const stem = baseName(file.name)
  const outputs: OutFile[] = []
  let n = 1
  for (const g of groups) {
    const doc = await PDFDocument.create()
    const pages = await doc.copyPages(src, g)
    pages.forEach(p => doc.addPage(p))
    const label = g.length === 1 ? `page-${g[0]! + 1}` : `pages-${g[0]! + 1}-${g[g.length - 1]! + 1}`
    outputs.push({ name: `${stem}-${label || n}.pdf`, blob: pdfBlob(await doc.save()) })
    n++
  }
  return outputs
}

async function renderPage(page: any, scale: number) {
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  await page.render({ canvasContext: ctx, canvas, viewport }).promise
  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Canvas export failed'))), type, quality)
  })
}

/**
 * Compress by re-rendering each page as a JPEG and rebuilding the PDF.
 * This is lossy and removes selectable text. It suits scans and photos.
 */
export async function compressPdf(
  file: File,
  opts: { quality: number, scale: number },
  onProgress?: (done: number, total: number) => void
): Promise<Blob> {
  const pdfjs = await loadPdfjs()
  const { PDFDocument } = await loadPdfLib()
  const src = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  const out = await PDFDocument.create()
  for (let i = 1; i <= src.numPages; i++) {
    const page = await src.getPage(i)
    const pointSize = page.getViewport({ scale: 1 })
    const canvas = await renderPage(page, opts.scale)
    const jpg = await canvasToBlob(canvas, 'image/jpeg', opts.quality)
    const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()))
    const p = out.addPage([pointSize.width, pointSize.height])
    p.drawImage(img, { x: 0, y: 0, width: pointSize.width, height: pointSize.height })
    canvas.width = canvas.height = 0
    onProgress?.(i, src.numPages)
  }
  return pdfBlob(await out.save())
}

/** Build one PDF from images (one image per page, page sized to the image). */
export async function imagesToPdf(files: File[]): Promise<Blob> {
  const { PDFDocument } = await loadPdfLib()
  const out = await PDFDocument.create()
  for (const file of files) {
    let bytes = new Uint8Array(await file.arrayBuffer())
    let img
    if (file.type === 'image/jpeg') {
      img = await out.embedJpg(bytes)
    } else if (file.type === 'image/png') {
      img = await out.embedPng(bytes)
    } else {
      // WebP, GIF, BMP and others: convert through a canvas
      const bmp = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      canvas.width = bmp.width
      canvas.height = bmp.height
      canvas.getContext('2d')!.drawImage(bmp, 0, 0)
      bytes = new Uint8Array(await (await canvasToBlob(canvas, 'image/png')).arrayBuffer())
      img = await out.embedPng(bytes)
    }
    const page = out.addPage([img.width, img.height])
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height })
  }
  return pdfBlob(await out.save())
}

/** Render every page of a PDF to PNG or JPEG. */
export async function pdfToImages(
  file: File,
  opts: { format: 'png' | 'jpeg', scale: number },
  onProgress?: (done: number, total: number) => void
): Promise<OutFile[]> {
  const pdfjs = await loadPdfjs()
  const src = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  const stem = baseName(file.name)
  const ext = opts.format === 'png' ? 'png' : 'jpg'
  const outputs: OutFile[] = []
  for (let i = 1; i <= src.numPages; i++) {
    const page = await src.getPage(i)
    const canvas = await renderPage(page, opts.scale)
    const blob = await canvasToBlob(canvas, `image/${opts.format}`, 0.92)
    outputs.push({ name: `${stem}-page-${i}.${ext}`, blob })
    canvas.width = canvas.height = 0
    onProgress?.(i, src.numPages)
  }
  return outputs
}

/** Zip several output files into one download. */
export async function zipFiles(files: OutFile[]): Promise<Blob> {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  files.forEach(f => zip.file(f.name, f.blob))
  return await zip.generateAsync({ type: 'blob' })
}
