import { defineConfig, loadEnv, type Plugin, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localStore } from './server/store.mjs'
import { guestbook } from './server/guestbook.mjs'
import { spotify } from './server/spotify.mjs'
import { visits } from './server/visits.mjs'

function neighborhood(): Plugin {
  function attach(server: ViteDevServer | PreviewServer) {
    const store = localStore('.neighborhood')
    const env = loadEnv(server.config.mode, process.cwd(), 'SPOTIFY_CLIENT_ID')
    server.middlewares.use('/api/guestbook', guestbook(store))
    server.middlewares.use('/api/visits', visits(store))
    server.middlewares.use('/api/spotify', spotify(store, env.SPOTIFY_CLIENT_ID))
  }
  return {
    name: 'neighborhood',
    configResolved(config) {
      config.server.fs.deny.push('**/.neighborhood/**')
    },
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), neighborhood()],
})
