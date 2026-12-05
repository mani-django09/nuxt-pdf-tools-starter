import { blob } from 'hub:blob'
import { createError, defineEventHandler, readMultipartFormData } from 'h3'

const MAX_BYTES = 25 * 1024 * 1024
const ALLOWED = ['application/pdf', 'application/zip', 'image/png', 'image/jpeg']

// POST /api/files  (multipart/form-data, field name "file")
// Stores a finished result (for example a merged PDF) in NuxtHub Blob.
export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event)
  const file = parts?.find(p => p.name === 'file' && p.filename)
  if (!file) throw createError({ statusCode: 400, statusMessage: 'Send a file in the "file" field' })
  if (file.data.length > MAX_BYTES) throw createError({ statusCode: 413, statusMessage: 'File is larger than 25 MB' })
  const type = file.type || 'application/octet-stream'
  if (!ALLOWED.includes(type)) throw createError({ statusCode: 415, statusMessage: 'Unsupported file type' })

  // Never trust the client file name: keep only safe characters.
  const safe = file.filename!.replace(/[^\w.\-]+/g, '_').slice(-80)
  const saved = await blob.put(`results/${Date.now()}-${safe}`, new Blob([file.data], { type }), { contentType: type })
  return { pathname: saved.pathname, size: saved.size, url: `/api/files/${saved.pathname}` }
})
