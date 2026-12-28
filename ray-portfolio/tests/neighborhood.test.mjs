import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { guestbook, validate } from '../server/guestbook.mjs'
import { localStore, redisStore } from '../server/store.mjs'
import { publicTrack, spotify } from '../server/spotify.mjs'
import { visits } from '../server/visits.mjs'

const store = () => localStore(mkdtempSync(join(tmpdir(), 'ray-test-')))
async function serve(t, handler) {
  const server = createServer(handler).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  return 'http://127.0.0.1:' + server.address().port
}

test('the TV checks navigation once per document and never retries an arrival', async t => {
  const origin = 'https://example.invalid'
  globalThis.window = { location: { origin } }
  globalThis.document = { referrer: '' }
  t.after(() => { delete globalThis.window; delete globalThis.document })
  let navigation
  t.mock.method(performance, 'getEntriesByType', type => {
    assert.equal(type, 'navigation')
    return navigation ? [{ type: navigation }] : []
  })
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/visits')
    assert.equal(options.credentials, 'omit')
    assert.equal(options.referrerPolicy, 'no-referrer')
    assert.equal(options.body, undefined)
    calls.push(options.method)
    if (options.method === 'POST') {
      assert.deepEqual(options.headers, { 'X-RR-Arrival': '1' })
      throw Error('lost response')
    }
    return Response.json({ count: 124 })
  })
  for (const [type, referrer, embedded, arrival] of [
    ['navigate', '', false, true], ['navigate', 'https://outside.invalid/', false, true],
    ['reload', '', false, false], ['back_forward', '', false, false],
    ['navigate', origin + '/', false, false], ['navigate', '', true, false],
    [undefined, '', false, false],
  ]) {
    navigation = type
    document.referrer = referrer
    window.top = embedded ? {} : window
    const { loadVisits } = await import('../src/components/visits.ts?doc=' + calls.length)
    const first = loadVisits()
    assert.equal(loadVisits(), first)
    if (arrival) await assert.rejects(first, /lost response/)
    else assert.equal(await first, 124)
    assert.equal(await loadVisits(), 124)
    assert.deepEqual(calls.slice(-2), [arrival ? 'POST' : 'GET', 'GET'])
  }
})

test('only a marked same-origin arrival adds to the existing rooftop total', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'ray-visits-'))
  writeFileSync(join(dir, 'visits.json'), '123')
  const url = await serve(t, visits(localStore(dir)))
  const first = await fetch(url)
  assert.deepEqual(await first.json(), { count: 123 })
  assert.equal(first.headers.get('cache-control'), 'no-store')
  const arrival = { 'X-RR-Arrival': '1' }
  for (const headers of [{}, { 'X-Neighborhood-Visit': '1' },
    { ...arrival, 'Sec-Fetch-Site': 'cross-site' }, { ...arrival, 'Sec-Fetch-Site': 'same-site' }]) {
    assert.equal((await fetch(url, { method: 'POST', headers })).status, 403)
  }
  const invalid = await fetch(url, { method: 'DELETE' })
  assert.equal(invalid.status, 405)
  assert.equal(invalid.headers.get('allow'), 'GET, POST')
  assert.equal(localStore(dir).visits(), 123)
  const post = await fetch(url, { method: 'POST', headers: { ...arrival, 'Sec-Fetch-Site': 'same-origin' } })
  assert.deepEqual(await post.json(), { count: 124 })
  assert.equal(post.headers.has('set-cookie'), false)
  assert.deepEqual(await (await fetch(url)).json(), { count: 124 })
  assert.equal(localStore(dir).visits(), 124)
})

test('the rooftop reads and increments only its own lifetime key in both environments', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const [verb, key] = JSON.parse(options.body)
    calls.push([verb, key])
    return Response.json({ result: verb === 'INCR' ? 13 : '12' })
  })
  const env = { UPSTASH_REDIS_REST_URL: 'https://example.invalid', UPSTASH_REDIS_REST_TOKEN: 'test' }
  const live = redisStore({ ...env, VERCEL_ENV: 'production' })
  assert.equal(await live.visits(), 12)
  assert.equal(await live.recordVisit(), 13)
  const preview = redisStore({ ...env, VERCEL_ENV: 'preview' })
  assert.equal(await preview.visits(), 12)
  assert.equal(await preview.recordVisit(), 13)
  assert.deepEqual(calls, [
    ['GET', 'ray:visits'], ['INCR', 'ray:visits'],
    ['GET', 'ray:visits:preview'], ['INCR', 'ray:visits:preview'],
  ])
})

test('missing storage never supplies a fabricated visit total', async t => {
  const url = await serve(t, visits(redisStore({})))
  const response = await fetch(url)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), {})
})

test('guestbook validates comments and names, including common disguises', () => {
  for (const text of [' ', 'x'.repeat(241), 'https://example.com', 'Sh!t', 'F.U.C.K', 'a$$hole', 'f u c k']) {
    assert.ok(validate({ text }).error, text)
  }
  assert.ok(validate({ name: 'BITCH', text: 'Hello' }).error)
  assert.equal(validate({ text: '  Classical   music  ' }).text, 'Classical music')
  assert.equal(validate({ text: 'Hello' }).name, 'Guest')
})

test('a second visitor can read notes and the server rejects malformed or repeated posts', async t => {
  const url = await serve(t, guestbook(store()))
  const post = (body, type = 'application/json') => fetch(url, { method: 'POST', headers: { 'content-type': type }, body })
  assert.equal((await post('{}','text/plain')).status, 403)
  assert.equal((await post('{')).status, 400)
  assert.equal((await post('x'.repeat(5000))).status, 413)
  const valid = JSON.stringify({ text: 'Hello!' })
  assert.equal((await post(valid)).status, 201)
  assert.equal((await post(valid)).status, 429)
  const { comments } = await (await fetch(url)).json()
  assert.equal(comments.length, 1)
  assert.equal(comments[0].text, 'Hello!')
  assert.equal(comments[0].ip, undefined)
})

test('local notes survive restarts, keep only 50 and stay separate from Spotify', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ray-notes-'))
  const data = localStore(dir)
  data.saveToken('private')
  const existing = Array.from({ length: 50 }, (_, i) => ({ text: String(50 - i) }))
  writeFileSync(join(dir, 'comments.json'), JSON.stringify(existing))
  data.post('one', { text: '51' })
  const result = localStore(dir).messages()
  assert.equal(result.length, 50)
  assert.deepEqual(result[0], { text: '51' })
  assert.equal(result.at(-1).text, '2')
})

test('a deployed guestbook fails closed without durable storage', async t => {
  const url = await serve(t, guestbook(redisStore({}), true))
  assert.equal((await fetch(url)).status, 503)
})

const playback = {
  currently_playing_type: 'track', is_playing: true, device: 'private',
  item: { name: 'Example', artists: [{ name: 'Test' }], id: '1234567890123456789012' },
}

test('only currently playing public track metadata is shared', () => {
  assert.equal(publicTrack({ ...playback, is_playing: false }), null)
  assert.equal(publicTrack({ ...playback, currently_playing_type: 'episode' }), null)
  assert.equal(publicTrack({ ...playback, item: { ...playback.item, is_local: true } }), null)
  assert.deepEqual(publicTrack(playback), { title: 'Example', artist: 'Test', id: playback.item.id })
})

test('Spotify refreshes on 401, rotates credentials and shares one playback check', async t => {
  const data = store()
  data.saveToken('old')
  const url = await serve(t, spotify(data, 'test'))
  const request = globalThis.fetch
  let checks = 0
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.includes('/api/token')) {
      assert.equal(options.body.get('refresh_token'), checks ? 'next' : 'old')
      return Response.json({ access_token: 'test', expires_in: 3600, refresh_token: 'next' })
    }
    return checks++ === 0 ? new Response(null, { status: 401 }) : Response.json(playback)
  })
  for (let i = 0; i < 2; i++) {
    const response = await request(url)
    assert.deepEqual(await response.json(), { status: 'playing', track: publicTrack(playback) })
  }
  assert.equal(checks, 2)
  assert.equal(data.getToken(), 'next')
})
