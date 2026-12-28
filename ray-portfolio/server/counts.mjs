// One representative file per demo. Room scenery can be preloaded and shared.
const resources = new Map([
  ['/', 'page'],
  ['/index.html', 'page'],
  ['/ray-rodriguez-resume.pdf', 'resume'],
  ['/exhibits/builder.webp', 'builder'],
  ['/exhibits/turn-confirm-table.webp', 'throw'],
  ['/exhibits/reel.webp', 'reel'],
  ['/exhibits/carousel.mp4', 'carousel'],
  ['/exhibits/selection.mp4', 'selection'],
])
export const fields = [...new Set(resources.values())]

export function metricFor(method, path, header) {
  if (method !== 'GET') return
  const metric = resources.get(path)
  if (!metric) return
  if (['sec-purpose', 'purpose', 'x-purpose'].some(name =>
    /prefetch|prerender|preview/i.test(header(name) || ''))) return
  if (metric === 'page') {
    const dest = header('sec-fetch-dest')
    if (dest ? dest !== 'document' : !header('accept')?.includes('text/html')) return
  }
  // PDF readers and video players can make multiple requests for one file.
  const range = header('range')
  if (range && !/^bytes=0-\d*$/i.test(range)) return
  return metric
}

const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
})
export const today = (now = new Date()) => calendar.format(now)
export const retention = 90

// Step through calendar dates rather than elapsed hours across DST changes.
export function daysEnding(day) {
  const last = Date.parse(day + 'T00:00:00Z')
  return Array.from({ length: retention }, (_, i) =>
    new Date(last - (retention - 1 - i) * 86400000).toISOString().slice(0, 10))
}

export const dailyKey = (day, preview = false) => 'ray:stats:' + (preview ? 'preview:' : 'production:') + day
export const visitKey = (preview = false) => preview ? 'ray:visits:preview' : 'ray:visits'

// The first request sets an expiry. Later requests never extend it.
const increment = `
  if ARGV[1] == 'page' then redis.call('INCR', KEYS[2]) end
  redis.call('HINCRBY', KEYS[1], ARGV[1], 1)
  if redis.call('TTL', KEYS[1]) < 0 then redis.call('EXPIRE', KEYS[1], ARGV[2]) end
  return 1`

export async function countHosted(metric, env, day = today()) {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
  if (!url?.startsWith('https://') || !token || !fields.includes(metric)) return
  const preview = env.VERCEL_ENV !== 'production'
  const command = ['EVAL', increment, 2, dailyKey(day, preview), visitKey(preview), metric, retention * 86400]
  const response = await fetch(url, {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command), signal: AbortSignal.timeout(2500),
  })
  if (!response.ok || (await response.json()).result !== 1) throw Error('Count unavailable')
}
