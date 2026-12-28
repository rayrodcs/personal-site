import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/report.css', ['report.css', 'text/css']],
  ['/report.js', ['report.js', 'text/javascript']],
  ['/office.webp', ['../../public/rooms/office.webp', 'image/webp']],
  ['/rr.webp', ['../../public/neighborhood/rr.webp', 'image/webp']],
  ['/inter.woff2', ['../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'font/woff2']],
  ['/mono.woff2', ['../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', 'font/woff2']],
])

export function dashboard(readReport) {
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    const host = '127.0.0.1:' + req.socket.localPort
    const site = req.headers['sec-fetch-site']
    if (req.headers.host !== host || (site && !['none', 'same-origin'].includes(site)) ||
        (req.headers.origin && req.headers.origin !== 'http://' + host)) {
      return res.writeHead(403).end()
    }
    if (req.method !== 'GET') return res.writeHead(405, { Allow: 'GET' }).end()
    try {
      if (req.url === '/report') {
        if (req.headers['x-rr-report'] !== '1') return res.writeHead(403).end()
        const data = await readReport()
        return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(data))
      }
      const file = files.get(req.url)
      if (!file) return res.writeHead(404).end()
      const body = await readFile(new URL(file[0], import.meta.url))
      res.writeHead(200, { 'Content-Type': file[1] }).end(body)
    } catch {
      // Never forward provider errors, URLs, configuration or stack traces.
      res.writeHead(503).end()
    }
  })
}
