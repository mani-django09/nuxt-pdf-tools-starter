import { blob } from 'hub:blob'
import { defineEventHandler } from 'h3'

// GET /api/files  -> list stored results
export default defineEventHandler(async () => {
  const { blobs } = await blob.list({ prefix: 'results/', limit: 100 })
  return blobs.map(b => ({ pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt }))
})
