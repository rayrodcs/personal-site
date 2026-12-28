export function visits(store) {
  return async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET')
      res.statusCode = 405
      return res.end('{}')
    }
    try {
      const count = await store.visits()
      if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid visit count')
      res.end(JSON.stringify({ count }))
    } catch {
      res.statusCode = 503
      res.end('{}')
    }
  }
}
