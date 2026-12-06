# Nuxt PDF Tools Starter

A small open-source [Nuxt 4](https://nuxt.com) starter with PDF tools that run **entirely in the browser**. No upload, no backend needed. Fork it, restyle it, and ship your own PDF utility site.

| Tool | What it does | Built with |
|---|---|---|
| Merge PDF | Combine PDFs in any order | [pdf-lib](https://pdf-lib.js.org) |
| Split PDF | Extract ranges (`1-3, 5, 8-`) or one file per page | pdf-lib |
| Compress PDF | Re-render pages as JPEG to shrink scans | [pdf.js](https://mozilla.github.io/pdf.js/) + pdf-lib |
| Image to PDF | JPG, PNG, WebP and more into one PDF | pdf-lib + canvas |
| PDF to Image | Every page to PNG or JPG, zipped | pdf.js + [JSZip](https://stuk.github.io/jszip/) |

Optional: store finished files with [NuxtHub Blob](https://hub.nuxt.com/docs/blob) (see below).

**Live demo:** https://nuxt-pdf-tools-starter.netlify.app
**Tutorial:** [Build browser-only PDF tools in Nuxt 4 (merge, split, compress) with pdf-lib and pdf.js](https://dev.to/binarycalc/build-browser-only-pdf-tools-in-nuxt-4-merge-split-compress-with-pdf-lib-and-pdfjs-1b66)

A larger, production PDF toolkit built on the same ideas is running at [smallpdf.us](https://smallpdf.us).

## Quick start

```bash
git clone https://github.com/<your-user>/nuxt-pdf-tools-starter.git
cd nuxt-pdf-tools-starter
npm install
npm run dev
```

Open http://localhost:3000. Requires Node 20.19+ (Node 22 recommended).

## How it is organised

```
app/
  composables/usePdf.ts   all PDF logic (browser only, libraries lazy loaded)
  components/FileDrop.vue drag and drop file picker
  pages/                  one page per tool
optional/nuxthub-blob/    opt-in server routes for NuxtHub Blob
```

`usePdf.ts` is plain TypeScript with no Vue dependency, so you can reuse the functions in any project:

```ts
import { mergePdfs, splitPdf, compressPdf, imagesToPdf, pdfToImages } from '~/composables/usePdf'

const merged: Blob = await mergePdfs([fileA, fileB])
```

## Limits worth knowing

- **Compress** works by rendering each page to a JPEG and rebuilding the PDF. Great for scans and photos, but text is no longer selectable and a text-only PDF may not get smaller (the tool tells you instead of downloading a bigger file).
- **Encrypted PDFs** are not supported by pdf-lib and show an error.
- Everything uses browser memory, so very large files (hundreds of MB) can fail on phones.

## NuxtHub Blob (optional)

Keep results (for example share links to a merged PDF) in [NuxtHub Blob](https://hub.nuxt.com/docs/blob). The default build does not need it.

1. Install the module:
   ```bash
   npx nuxt module add hub
   ```
2. Enable blob storage in `nuxt.config.ts`:
   ```ts
   modules: ['@nuxthub/core'],
   hub: { blob: true },
   ```
3. Copy the routes in:
   ```bash
   cp -r optional/nuxthub-blob/server/api/files server/api/
   ```
4. Upload a result from any tool page:
   ```ts
   const body = new FormData()
   body.append('file', new File([blob], 'merged.pdf', { type: 'application/pdf' }))
   const { url } = await $fetch('/api/files', { method: 'POST', body })
   ```

Routes: `POST /api/files` (25 MB max, PDF, ZIP, PNG, JPEG only), `GET /api/files` (list), `GET /api/files/results/<name>` (download). Locally files go to `.data/blob`. In production set a driver such as S3, Cloudflare R2 or Vercel Blob (see the NuxtHub docs). Add your own authentication before exposing these routes publicly.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run generate` | Static site (all tools work without a server) |
| `npm run preview` | Preview the build |

## Contributing

Issues and pull requests are welcome. Good first ideas: rotate pages, reorder pages, add a watermark, page numbers, i18n.

## License

MIT
