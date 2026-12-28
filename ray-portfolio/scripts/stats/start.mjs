import { existsSync } from 'node:fs'
import { dashboard } from './server.mjs'
import { localReport, productionReport, sampleReport } from './report.mjs'

const [mode = '--production', ...extra] = process.argv.slice(2)
if (extra.length || !['--sample', '--local', '--production'].includes(mode)) {
  console.error('Use npm run stats with either -- --sample, -- --local or no flag.')
  process.exit(1)
}
if (mode === '--production' && existsSync('.env.stats.local')) process.loadEnvFile('.env.stats.local')

function getReport() {
  if (mode === '--sample') return sampleReport()
  if (mode === '--local') return localReport('.neighborhood')
  if (!process.env.STATS_REDIS_REST_URL || !process.env.STATS_REDIS_REST_TOKEN) {
    return { source: 'unconfigured' }
  }
  return productionReport(process.env)
}

const port = { '--production': 4310, '--sample': 4311, '--local': 4312 }[mode]
dashboard(getReport).on('error', error => {
  console.error('Cannot start Mission Control on port ' + port + ' (' + error.code + ').')
  process.exitCode = 1
}).listen(port, '127.0.0.1', () => {
  console.log('Mission Control (' + mode.slice(2) + ')  http://127.0.0.1:' + port + '/')
})
