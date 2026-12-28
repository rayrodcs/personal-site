import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { dailyKey, daysEnding, fields, today, visitKey } from '../../server/counts.mjs'

function number(value) {
  if (typeof value === 'string' && /^\d+$/.test(value)) value = Number(value)
  if (!Number.isSafeInteger(value) || value < 0) throw Error('Invalid counter')
  return value
}

function report(source, lifetime, dates, rows) {
  if (rows.length !== dates.length) throw Error('Incomplete report')
  const days = dates.map((date, i) => {
    const row = rows[i]
    if (!Array.isArray(row) || row.length !== fields.length) throw Error('Invalid day')
    const counts = row.every(value => value === null) ? null :
      Object.fromEntries(fields.map((key, j) => [key, number(row[j] === null ? 0 : row[j])]))
    return { date, counts }
  })
  return { source, lifetime: lifetime === null ? null : number(lifetime), days }
}

export async function productionReport(env, day = today()) {
  const token = env.STATS_REDIS_REST_TOKEN
  if (!token || !env.STATS_REDIS_REST_URL) throw Error('Missing statistics credentials')
  const url = new URL(env.STATS_REDIS_REST_URL)
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.upstash.io') ||
      url.username || url.password || url.port || url.pathname !== '/' || url.search || url.hash) {
    throw Error('Invalid Upstash endpoint')
  }
  const dates = daysEnding(day)
  const commands = [
    ['GET', visitKey()],
    ...dates.map(date => ['HMGET', dailyKey(date), ...fields]),
  ]
  const response = await fetch(url.origin + '/pipeline', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands), redirect: 'error', signal: AbortSignal.timeout(6500),
  })
  if (!response.ok) throw Error('Request failed')
  const results = await response.json()
  if (!Array.isArray(results) || results.some(item => !item || item.error || !('result' in item))) {
    throw Error('Incomplete response')
  }
  const [lifetime, ...rows] = results.map(item => item.result)
  return report('production', lifetime, dates, rows)
}

export async function localReport(directory, day = today()) {
  async function read(name, fallback) {
    try { return JSON.parse(await readFile(join(directory, name), 'utf8')) }
    catch (error) {
      if (error.code === 'ENOENT') return fallback
      throw error
    }
  }
  const dates = daysEnding(day)
  const totals = await read('totals.json', {})
  return report('local', await read('visits.json', null), dates,
    dates.map(date => fields.map(key => totals[date]?.[key] ?? null)))
}

// Fictional data is only available via an explicit command-line option.
export function sampleReport(day = today()) {
  const dates = daysEnding(day)
  const rows = dates.map((_, i) => {
    const n = i % 7
    const page = [16, 31, 24, 37, 22, 18, 29][n] + (i * 17 % 11)
    return [page, Math.floor(page / 7), 3 + i % 6, 2 + i % 4, 1 + i % 3, i % 4, i % 3]
  })
  return report('sample', 4286, dates, rows)
}
