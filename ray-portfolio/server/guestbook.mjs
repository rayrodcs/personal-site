import { randomUUID } from 'node:crypto'

const words = [
  'fuck(?:er|ing|ed|s|ers)?', 'motherfucker', 'shit(?:ty|s|ting)?', 'bullshit',
  'bitch(?:es|y)?', 'ass(?:hole|holes)?', 'bastards?', 'dick(?:head|s)?',
  'cunts?', 'pussy', 'cock', 'whore', 'slut', 'nigg(?:er|a)s?', 'fagg?ots?',
]
const prohibited = new RegExp('\\b(?:' + words.join('|') + ')\\b')
const substitutions = { '@':'a', '4':'a', '3':'e', '1':'i', '!':'i', '0':'o', '$':'s', '5':'s', '7':'t' }

function offensive(value) {
  const text = value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[@4310$57]|(?<=\w)!(?=\w)/g, c => substitutions[c])
    .replace(/([a-z])\1{2,}/g, '$1')
  return prohibited.test(text) || prohibited.test(text.replace(/[^a-z\s]/g, '')) ||
    prohibited.test(text.replace(/(?:\b[a-z]\s+){2,}[a-z]\b/g, letters => letters.replace(/\s/g, '')))
}

function clean(value) {
  return typeof value === 'string' ? value.normalize('NFKC').replace(/\p{Cf}/gu, '')
    .replace(/[\s\p{Cc}]+/gu, ' ').trim() : ''
}

export function validate(input) {
  const name = clean(input?.name) || 'Guest'
  const text = clean(input?.text)
  if (!text) return { error: 'Write a message first.' }
  if (name.length > 24 || text.length > 240) return { error: 'Use up to 24 characters for your name and 240 for your note.' }
  if (offensive(name) || offensive(text)) return { error: 'Please remove profanity from your name or message.' }
  if (/https?:|www\.|(?:\w+\.)+(com|org|net|io|dev|xyz|co|me)\b/i.test(name + ' ' + text)) {
    return { error: 'Please leave links out of the guestbook.' }
  }
  return { id: randomUUID(), name, text, time: Date.now() }
}

async function body(req) {
  if (req.body !== undefined) return req.body
  let raw = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 4096) return null
  }
  return JSON.parse(raw)
}

export function guestbook(store, hosted = false) {
  return async function handler(req, res) {
    function reply(code, data) {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    try {
      if (req.method === 'GET') return reply(200, { comments: await store.messages() })
      if (req.method !== 'POST') return reply(405, { error: 'Unsupported method.' })
      if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '') ||
        req.headers['sec-fetch-site'] === 'cross-site') return reply(403, { error: 'Post from the guestbook.' })
      if (+req.headers['content-length'] > 4096) return reply(413, { error: 'That message is too long.' })
      const input = await body(req).catch(() => null)
      const comment = validate(input)
      if (comment.error) return reply(400, comment)
      const ip = (hosted ? req.headers['x-vercel-forwarded-for']?.split(',')[0] : req.socket.remoteAddress) || 'unknown'
      if (!await store.post(ip, comment)) return reply(429, { error: 'Please wait 15 seconds between notes.' })
      return reply(201, { comment })
    } catch {
      return reply(503, { error: 'The guestbook is unavailable. Please try again later.' })
    }
  }
}
