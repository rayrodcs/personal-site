const endpoint = 'https://api.spotify.com/v1/me/player/currently-playing'

async function spotifyFetch(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(5500) })
  if (response.status === 429) {
    const error = new Error('Spotify busy')
    error.delay = Math.max(30, Number(response.headers.get('Retry-After')) || 60)
    throw error
  }
  return response
}

// Only a public track and its artists may cross the server boundary.
// Don't expose a device, listening history, local file or authorization token.
export function publicTrack(data) {
  const track = data?.item
  if (!data?.is_playing || data.currently_playing_type !== 'track' || track?.is_local ||
      !track?.name || !/^[a-zA-Z0-9]{22}$/.test(track.id)) return null
  return { id: track.id, title: track.name, artist: track.artists.map(a => a.name).join(', ') }
}

export function spotify(store, clientId) {
  let access, expires = 0, next = 0, pending, cached
  async function token() {
    if (access && Date.now() < expires) return access
    const refresh = await store.getToken()
    if (!refresh) return null
    const response = await spotifyFetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      body: new URLSearchParams({ client_id: clientId, grant_type: 'refresh_token', refresh_token: refresh }),
    })
    if (!response.ok) throw Error('Spotify authorization unavailable')
    const result = await response.json()
    if (result.refresh_token) await store.saveToken(result.refresh_token)
    expires = Date.now() + (result.expires_in - 60) * 1000
    access = result.access_token
    return access
  }

  async function update() {
    let delay = 12
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const bearer = clientId && await token()
        if (!bearer) {
          cached = { status: 'disconnected' }
          return
        }
        const response = await spotifyFetch(endpoint, { headers: { Authorization: 'Bearer ' + bearer } })
        if (response.status === 401) {
          access = undefined
          continue
        }
        if (!response.ok) throw Error('Playback unavailable')
        const track = response.status === 204 ? null : publicTrack(await response.json())
        cached = track ? { status: 'playing', track } : { status: 'idle' }
        return
      }
      throw Error('Reauthorization needed')
    } catch (error) {
      delay = error.delay || 60
      cached = { status: 'unavailable' }
    } finally {
      next = Date.now() + delay * 1000
    }
  }

  return async function handler(req, res) {
    if (req.method !== 'GET') { res.writeHead(405); res.end(); return }
    if (Date.now() >= next) {
      pending ??= update().finally(() => { pending = undefined })
      await pending
    }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(cached))
  }
}
