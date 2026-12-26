import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { loadEnv } from 'vite'
import { localStore } from '../server/store.mjs'

const { SPOTIFY_CLIENT_ID: clientId } = loadEnv('development', process.cwd(), 'SPOTIFY_CLIENT_ID')
const redirect = 'http://127.0.0.1:43821/callback'
if (!clientId) {
  console.error('Set SPOTIFY_CLIENT_ID in .env.local and register ' + redirect + ' in your Spotify app settings.')
  process.exit(1)
}
const verifier = randomBytes(48).toString('base64url')
const state = randomBytes(24).toString('base64url')
const query = new URLSearchParams({
  client_id: clientId, response_type: 'code', redirect_uri: redirect,
  scope: 'user-read-currently-playing', state, code_challenge_method: 'S256',
  code_challenge: createHash('sha256').update(verifier).digest('base64url'),
})

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect)
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  if (url.pathname !== '/callback' || url.searchParams.get('state') !== state) {
    res.writeHead(400).end('Invalid callback.')
    return
  }
  clearTimeout(timeout)
  server.close()
  try {
    const code = url.searchParams.get('code')
    if (!code) throw Error()
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ client_id: clientId, grant_type: 'authorization_code',
        redirect_uri: redirect, code, code_verifier: verifier }),
    })
    const result = await response.json()
    if (!response.ok || !result.refresh_token) throw Error()
    localStore('.neighborhood').saveToken(result.refresh_token)
    console.log('Spotify connected. Your token stays in .neighborhood/spotify.json.')
    res.end('Spotify connected. You can close this tab and return to the neighborhood.')
  } catch {
    process.exitCode = 1
    res.writeHead(400).end('Connection failed. Check your Spotify app and run npm run spotify again.')
  }
})
const timeout = setTimeout(() => { server.close(); console.error('Authorization timed out.') }, 300000)
server.listen(43821, '127.0.0.1', () => {
  console.log('Open this link to share the track you are playing with visitors.\nhttps://accounts.spotify.com/authorize?' + query)
})
