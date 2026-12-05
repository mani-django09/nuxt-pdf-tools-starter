import { blob } from 'hub:blob'
import { createError, defineEventHandler, getRouterParam } from 'h3'

// GET /api/files/results/<name>  -> download a stored file
export default defineEventHandler(async (event) => {
  const pathname = getRouterParam(event, 'pathname')
  if (!pathname || !pathname.startsWith('results/')) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return blob.serve(event, pathname)
})
