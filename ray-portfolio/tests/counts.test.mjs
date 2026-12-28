import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import middleware, { config } from '../middleware.js'
import { countHosted, daysEnding, fields, metricFor, today } from '../server/counts.mjs'
import { localStore } from '../server/store.mjs'
import { localReport, productionReport, sampleReport } from '../scripts/stats/report.mjs'
import { dashboard } from '../scripts/stats/server.mjs'

const metric = (path, headers = {}) => metricFor('GET', path, name => headers[name])
const day = '2026-12-28'
const credentials = {
  STATS_REDIS_REST_URL: 'https://example.upstash.io', STATS_REDIS_REST_TOKEN: 'test-only',
}
const hosted = {
  UPSTASH_REDIS_REST_URL: 'https://example.invalid', UPSTASH_REDIS_REST_TOKEN: 'test-only',
  VERCEL_ENV: 'production',
}

test('the portfolio dev server blocks local reports, private storage and environment files', async t => {
  const { createServer: vite } = await import('vite')
  // Expand the Windows short form of TEMP to match Vite's resolved paths.
  const root = realpathSync.native(mkdtempSync(join(tmpdir(), 'rr-vite-')))
  const privateFiles = ['.env.stats.local', '.neighborhood/totals.json', 'scripts/stats/index.html', 'scripts/stats/report.js']
  mkdirSync(join(root, '.neighborhood'))
  mkdirSync(join(root, 'scripts/stats'), { recursive: true })
  for (const path of [...privateFiles, 'public-example.txt']) writeFileSync(join(root, path), 'example')
  const server = await vite({
    root, configFile: resolve('vite.config.ts'), logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { host: '127.0.0.1', port: 0, hmr: false, fs: { allow: [root] } },
  })
  t.after(() => server.close())
  await server.listen()
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/'
  assert.equal((await fetch(base + 'public-example.txt')).status, 200)
  for (const path of privateFiles) assert.equal((await fetch(base + path)).status, 403, path)
})

test('only selected, existing resources count, without room warm-ups, polls or lookahead', () => {
  const headers = { 'sec-fetch-dest': 'document' }
  assert.deepEqual(config.matcher.map(path => metric(path, headers)), ['page', ...fields])
  for (const path of config.matcher) {
    if (metric(path, headers) !== 'page') assert.ok(existsSync('public' + path))
    assert.equal(metricFor('HEAD', path, () => null), undefined)
    for (const purpose of ['prefetch', 'prefetch;prerender', 'preview']) {
      assert.equal(metric(path, { ...headers, 'sec-purpose': purpose }), undefined)
    }
  }
  for (const path of ['/api/visits', '/api/spotify', '/api/guestbook', '/rooms/office.webp',
    '/rooms/office-phone.webp', '/privacy.html', '/exhibits/other.webp', '/#work/satellite-lab']) {
    assert.equal(metric(path, headers), undefined)
  }
  assert.equal(metric('/', { accept: 'text/html, */*' }), 'page')
  assert.equal(metric('/', { 'sec-fetch-dest': 'iframe' }), undefined)
  assert.equal(metric('/'), undefined)
  for (const range of ['bytes=0-', 'bytes=0-1']) {
    assert.equal(metric('/exhibits/selection.mp4', { range }), 'selection')
  }
  for (const range of ['bytes=2-', 'bytes=900-999', 'bytes=-200', 'bytes=0-1,500-']) {
    assert.equal(metric('/exhibits/selection.mp4', { range }), undefined)
    assert.equal(metric('/ray-rodriguez-resume.pdf', { range }), undefined)
  }
})

test('calendar rolls over at New York midnight and survives both daylight saving transitions', () => {
  assert.equal(today(new Date('2026-12-28T04:59Z')), '2026-12-27')
  assert.equal(today(new Date('2026-12-28T05:00Z')), day)
  assert.equal(today(new Date('2026-06-01T04:00Z')), '2026-06-01')
  for (const date of ['2026-03-10', '2026-11-03']) {
    const dates = daysEnding(date)
    assert.equal(new Set(dates).size, 90)
    assert.equal(dates.at(-1), date)
  }
})

test('local counts carry the TV total forward, prune old dates, and expose only approved fields', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'rr-counts-'))
  const store = localStore(dir)
  const empty = await localReport(dir, day)
  assert.equal(empty.lifetime, null)
  assert.ok(empty.days.every(row => row.counts === null))
  writeFileSync(join(dir, 'visits.json'), '100')
  store.count('page', '2026-09-29')
  store.count('throw', '2026-09-30')
  for (let i = 0; i < 12; i++) store.count('page', day)
  store.count('resume', day)
  store.count('unexpected', day)
  assert.deepEqual(readdirSync(dir).sort(), ['totals.json', 'visits.json'])
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'totals.json'))), {
    '2026-09-30': { throw: 1 }, [day]: { page: 12, resume: 1 },
  })
  const data = await localReport(dir, day)
  assert.equal(data.lifetime, 113)
  assert.equal(data.days[0].counts.throw, 1)
  assert.equal(data.days[1].counts, null)
  assert.equal(data.days.at(-1).counts.resume, 1)
  assert.equal(data.days.at(-1).counts.reel, 0)
})

test('concurrent hosted increments each send a single atomic command with a fixed 90-day expiry', async t => {
  const writes = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    writes.push(JSON.parse(options.body))
    return Response.json({ result: 1 })
  })
  await Promise.all(Array.from({ length: 20 }, () => countHosted('page', hosted, day)))
  assert.equal(writes.length, 20)
  for (const [verb, script, ...args] of writes) {
    assert.equal(verb, 'EVAL')
    assert.match(script, /ARGV\[1\] == 'page'.*'INCR'/)
    assert.match(script, /'HINCRBY'/)
    assert.match(script, /'TTL'.*< 0.*'EXPIRE'/)
    assert.deepEqual(args, [2, 'ray:stats:production:' + day, 'ray:visits', 'page', 7776000])
  }
  await countHosted('builder', { ...hosted, VERCEL_ENV: 'preview' }, day)
  assert.deepEqual(writes.at(-1).slice(3, 6), ['ray:stats:preview:' + day, 'ray:visits:preview', 'builder'])
  await countHosted('unknown', hosted, day)
  await countHosted('page', {}, day)
  assert.equal(writes.length, 21)
})

test('middleware drops query and identity data, and storage failure cannot interrupt file delivery', async t => {
  for (const [key, value] of Object.entries(hosted)) {
    const prior = process.env[key]
    t.after(() => { if (prior === undefined) delete process.env[key]; else process.env[key] = prior })
    process.env[key] = value
  }
  const writes = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    writes.push({ url, options })
    throw Error('offline')
  })
  const res = middleware(new Request('https://example.invalid/exhibits/reel.webp?text=unwanted', {
    headers: { cookie: 'unwanted', referer: 'https://unwanted.invalid/', 'x-forwarded-for': '192.0.2.1' },
  }))
  assert.equal(res.headers.get('x-middleware-next'), '1')
  assert.equal(res.headers.has('set-cookie'), false)
  assert.equal(writes.length, 1)
  assert.doesNotMatch(JSON.stringify(writes), /unwanted|192\.0\.2\.1/)
  assert.equal(JSON.parse(writes[0].options.body)[5], 'reel')
})

test('production reads only the lifetime key and allowlisted daily fields in one read-only pipeline', async t => {
  await assert.rejects(productionReport(hosted))
  await assert.rejects(productionReport({ ...credentials, STATS_REDIS_REST_URL: 'http://example.invalid' }))
  const empty = Array(fields.length).fill(null)
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, credentials.STATS_REDIS_REST_URL + '/pipeline')
    assert.equal(options.redirect, 'error')
    const commands = JSON.parse(options.body)
    assert.deepEqual(commands, [
      ['GET', 'ray:visits'],
      ...daysEnding(day).map(date => ['HMGET', 'ray:stats:production:' + date, ...fields]),
    ])
    return Response.json(commands.map((_, i) => ({
      result: i === 0 ? '384' : i === 90 ? ['40', '6', null, null, '1', null, null] : empty,
    })))
  })
  const data = await productionReport(credentials, day)
  assert.equal(data.lifetime, 384)
  assert.equal(data.days.at(-1).counts.page, 40)
  assert.equal(data.days.at(-2).counts, null)
  assert.equal(data.days.at(-1).counts.reel, 1)
  assert.equal(data.source, 'production')
  assert.equal(sampleReport(day).source, 'sample')
})

test('an invalid, partial or denied read cannot appear as a successful report', async t => {
  let reply
  t.mock.method(globalThis, 'fetch', async () => Response.json(reply))
  for (reply of [[{ result: 0 }], [{ error: 'not allowed' }], null, [{ result: 'bad' }, ...Array(90).fill({ result: [] })]]) {
    await assert.rejects(productionReport(credentials))
  }
})

test('local dashboard rejects foreign origins, invalid hosts and arbitrary files, and masks provider errors', async t => {
  let calls = 0
  const server = dashboard(() => {
    if (calls++) throw Error('private details')
    return sampleReport(day)
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port
  const headers = { 'X-RR-Report': '1' }
  assert.equal((await fetch(base + '/report')).status, 403)
  assert.equal((await fetch(base + '/report', { headers: { ...headers, origin: 'https://example.invalid' } })).status, 403)
  assert.equal((await fetch(base.replace('127.0.0.1', 'localhost') + '/', { signal: AbortSignal.timeout(3000) })).status, 403)
  assert.equal((await fetch(base + '/report', { method: 'POST', headers })).status, 405)
  assert.equal((await fetch(base + '/.env.stats.local')).status, 404)
  assert.equal((await fetch(base + '/server.mjs')).status, 404)
  assert.equal(calls, 0)
  const valid = await fetch(base + '/report', { headers })
  assert.equal(valid.headers.get('cache-control'), 'no-store')
  assert.equal((await valid.json()).source, 'sample')
  const failure = await fetch(base + '/report', { headers })
  assert.equal(failure.status, 503)
  assert.equal(await failure.text(), '')
})
