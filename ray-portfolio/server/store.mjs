import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { daysEnding, fields, today, visitKey } from './counts.mjs'

const list = 'ray:guestbook'
const limit = 50
const cooldown = 15

// Local Vite sessions use separate files. A deployed function must never
// acknowledge a comment saved only to its own temporary filesystem.
export function localStore(directory) {
  function read(key, fallback) {
    try { return JSON.parse(readFileSync(join(directory, key), 'utf8')) }
    catch (error) {
      if (error.code === 'ENOENT') return fallback
      throw error
    }
  }
  function write(key, value) {
    mkdirSync(directory, { recursive: true, mode: 0o700 })
    const temp = join(directory, randomUUID())
    writeFileSync(temp, JSON.stringify(value), { mode: 0o600 })
    renameSync(temp, join(directory, key))
  }
  const visitors = new Map()
  const messages = () => read('comments.json', [])
  return {
    visits() {
      const count = read('visits.json', 0)
      if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid visit count')
      return count
    },
    recordVisit() {
      const count = this.visits() + 1
      if (!Number.isSafeInteger(count)) throw Error('Invalid visit count')
      write('visits.json', count)
      return count
    },
    count(metric, day = today()) {
      if (!fields.includes(metric)) return
      const totals = read('totals.json', {})
      const first = daysEnding(day)[0]
      for (const date of Object.keys(totals)) if (date < first) delete totals[date]
      const row = totals[day] ??= {}
      row[metric] = (row[metric] ?? 0) + 1
      write('totals.json', totals)
    },
    messages,
    post(ip, comment) {
      const now = Date.now()
      for (const [key, until] of visitors) if (until <= now) visitors.delete(key)
      if (visitors.has(ip)) return false
      write('comments.json', [comment, ...messages()].slice(0, limit))
      visitors.set(ip, now + cooldown * 1000)
      return true
    },
    getToken: () => read('spotify.json', null),
    saveToken: token => write('spotify.json', token),
  }
}

export function redisStore(env) {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
  async function command(...args) {
    if (!url?.startsWith('https://') || !token) throw Error('Storage not configured')
    const response = await fetch(url, {
      method: 'POST', signal: AbortSignal.timeout(4500),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    })
    if (!response.ok) throw Error('Storage unavailable')
    const data = await response.json()
    if (data.error || !('result' in data)) throw Error('Storage command failed')
    return data.result
  }
  const initial = env.SPOTIFY_REFRESH_TOKEN
  const tokenKey = 'ray:spotify:' + digest(initial || '')
  const lifetime = visitKey(env.VERCEL_ENV !== 'production')
  return {
    async visits() {
      const result = await command('GET', lifetime)
      return Number(result ?? 0)
    },
    recordVisit() {
      return command('INCR', lifetime)
    },
    async messages() {
      const rows = await command('LRANGE', list, 0, limit - 1)
      return rows.map(row => JSON.parse(row))
    },
    async post(ip, comment) {
      // One atomic operation across concurrent functions. IP keys expire.
      const script = `
        if not redis.call('SET', KEYS[2], '1', 'EX', ARGV[1], 'NX') then return 0 end
        redis.call('LPUSH', KEYS[1], ARGV[2])
        redis.call('LTRIM', KEYS[1], 0, ARGV[3])
        return 1`
      return (await command('EVAL', script, 2, list, list + ':' + digest(ip), cooldown, JSON.stringify(comment), limit - 1)) === 1
    },
    async getToken() {
      if (!initial) return null
      return (url && token && await command('GET', tokenKey)) || initial
    },
    saveToken: value => command('SET', tokenKey, value, 'EX', 180 * 86400),
  }
}

function digest(value) {
  return createHash('sha256').update(value).digest('hex')
}
