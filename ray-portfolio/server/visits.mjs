export function visits(store) {
  return async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    const arrival = req.method === 'POST'
    if (!arrival && req.method !== 'GET') {
      res.setHeader('Allow', 'GET, POST')
      res.statusCode = 405
      return res.end('{}')
    }
    // Reject form submits, cross-site requests and older clients' per-tab posts.
    const site = req.headers['sec-fetch-site']
    if (arrival && (req.headers['x-rr-arrival'] !== '1' || (site && site !== 'same-origin'))) {
      res.statusCode = 403
      return res.end('{}')
    }
    try {
      const count = arrival ? await store.recordVisit() : await store.visits()
      if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid visit count')
      res.end(JSON.stringify({ count }))
    } catch {
      res.statusCode = 503
      res.end('{}')
    }
  }
}
