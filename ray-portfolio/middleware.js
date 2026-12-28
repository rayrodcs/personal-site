import { next, waitUntil } from '@vercel/functions'
import { countHosted, metricFor } from './server/counts.mjs'

// Vercel statically analyzes the matcher. Keep this list in sync with metricFor.
export const config = {
  matcher: [
    '/', '/index.html', '/ray-rodriguez-resume.pdf',
    '/exhibits/builder.webp', '/exhibits/turn-confirm-table.webp', '/exhibits/reel.webp',
    '/exhibits/carousel.mp4', '/exhibits/selection.mp4',
  ],
}

export default function middleware(request) {
  const metric = metricFor(request.method, new URL(request.url).pathname, name => request.headers.get(name))
  if (metric) {
    // Never forward the request, cookies or headers to the store.
    waitUntil(countHosted(metric, process.env).catch(() => {}))
  }
  return next()
}
