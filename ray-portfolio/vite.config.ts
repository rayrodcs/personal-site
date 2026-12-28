import { defineConfig, loadEnv, type Plugin, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localStore } from './server/store.mjs'
import { guestbook } from './server/guestbook.mjs'
import { spotify } from './server/spotify.mjs'
import { visits } from './server/visits.mjs'
import { metricFor } from './server/counts.mjs'

function neighborhood(): Plugin {
  function attach(server: ViteDevServer | PreviewServer) {
    const store = localStore('.neighborhood')
    const env = loadEnv(server.config.mode, process.cwd(), 'SPOTIFY_CLIENT_ID')
    server.middlewares.use((req, _res, next) => {
      const metric = metricFor(req.method, req.url?.split('?')[0], (name: string) => req.headers[name])
      if (metric) {
        try { store.count(metric) } catch { /* An unavailable counter must not block the page. */ }
      }
      next()
    })
    server.middlewares.use('/api/guestbook', guestbook(store))
    server.middlewares.use('/api/visits', visits(store))
    server.middlewares.use('/api/spotify', spotify(store, env.SPOTIFY_CLIENT_ID))
  }
  return {
    name: 'neighborhood',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), neighborhood()],
  // Vite compiles fs.deny before configResolved. Keep the Vite 8 defaults
  // alongside the two local-only directories when replacing its deny list.
  server: { fs: { deny: [
    '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
    '**/.neighborhood/**', '**/scripts/stats/**',
  ] } },
  build: { rolldownOptions: { input: ['index.html', 'privacy.html'] } },
})
