export function visits(store) {
  return async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    const increment = req.method === 'POST'
    if (!increment && req.method !== 'GET') {
      res.setHeader('Allow', 'GET, POST')
      res.statusCode = 405
      return res.end('{}')
    }
    // Only the page registers an arrival. Links, previews and reads never increment.
    if (increment && (req.headers['x-neighborhood-visit'] !== '1' ||
      req.headers['sec-fetch-site'] === 'cross-site')) {
      res.statusCode = 403
      return res.end('{}')
    }
    try {
      const count = await store.visits(increment)
      if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid visit count')
      res.end(JSON.stringify({ count }))
    } catch {
      res.statusCode = 503
      res.end('{}')
    }
  }
}
