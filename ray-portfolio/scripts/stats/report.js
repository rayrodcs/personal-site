const find = selector => document.querySelector(selector)
const number = value => value == null ? '—' : value.toLocaleString('en-US')
const dayLabel = (date, weekday = false) => new Date(date + 'T00:00Z').toLocaleDateString('en-US', {
  timeZone: 'UTC', ...(weekday ? { weekday: 'short' } : { month: 'short', day: 'numeric' }),
})
function element(tag, text) {
  const el = document.createElement(tag)
  if (text != null) el.textContent = text
  return el
}

let report
let period = 7
const range = find('.plot input')
const bars = find('#bars')
const labels = find('#labels')
const status = find('#status')
const refresh = find('#refresh')
const controls = find('fieldset')

function inspect() {
  const index = range.valueAsNumber
  const { date, counts } = report.days.slice(-period)[index]
  bars.querySelector('.current')?.classList.remove('current')
  bars.children[index].classList.add('current')
  const text = dayLabel(date) + ' · ' + (counts
    ? number(counts.page) + (counts.page === 1 ? ' page load' : ' page loads')
    : 'No data')
  find('#reading').textContent = text
  range.setAttribute('aria-valuetext', text)
}
range.addEventListener('input', inspect)
range.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || event.buttons) return
  const rect = range.getBoundingClientRect()
  range.value = Math.floor((event.clientX - rect.left) / rect.width * period)
  inspect()
})

function chart(days) {
  const peak = Math.max(1, ...days.map(day => day.counts?.page ?? 0))
  const unit = Math.pow(10, Math.floor(Math.log10(peak)))
  const top = [1, 2, 4, 6, 8, 10].map(n => n * unit).find(n => n >= peak && n % 2 === 0)
  find('.chart').style.setProperty('--axis', (number(top).length + 1.4) + 'ch')
  find('.grid').replaceChildren(...[top, top / 2, 0].map(value => {
    const tick = element('span')
    tick.dataset.count = number(value)
    return tick
  }))
  bars.replaceChildren(...days.map(day => {
    const column = element('div')
    if (day.counts) {
      const bar = element('span')
      bar.style.height = day.counts.page / top * 100 + '%'
      column.append(bar)
    } else column.className = 'missing'
    return column
  }))
  labels.classList.toggle('week', period <= 7)
  const axis = period <= 7 ? days : [days[0], days[Math.floor(period / 2)], days.at(-1)]
  labels.replaceChildren(...axis.map(day => element('span', dayLabel(day.date, period === 7))))
  range.max = days.length - 1
  range.disabled = days.length === 1
  range.value = days.length - 1
  inspect()
}

function requests(selector, totals, entries) {
  const peak = Math.max(1, ...entries.map(([field]) => totals[field]))
  find(selector).replaceChildren(...entries.map(([field, title]) => {
    const row = element('div')
    const meter = element('meter')
    meter.setAttribute('aria-hidden', 'true')
    meter.max = peak
    meter.value = totals[field]
    row.append(element('dt', title), element('dd', number(totals[field])), meter)
    return row
  }))
}

function table(days) {
  find('tbody').replaceChildren(...days.slice().reverse().map(({ date, counts }) => {
    const row = element('tr')
    const values = counts ? [counts.page, counts.resume, counts.builder + counts.throw + counts.reel,
      counts.carousel + counts.selection] : [null, null, null, null]
    row.append(element('th', dayLabel(date)), ...values.map(value => element('td', number(value))))
    return row
  }))
}

function notice(title, message) {
  find('#notice').hidden = false
  find('#notice h2').textContent = title
  find('#notice p').textContent = message
}

function render() {
  const days = report.days.slice(-period)
  const recorded = days.filter(day => day.counts)
  const totals = {}
  for (const { counts } of recorded) {
    for (const [key, count] of Object.entries(counts)) totals[key] = (totals[key] ?? 0) + count
  }
  find('#notice').hidden = true
  find('#results').hidden = false
  for (const button of controls.elements) button.setAttribute('aria-pressed', Number(button.value) === period)
  for (const output of document.querySelectorAll('.summary dd')) {
    output.textContent = number(output.id === 'lifetime' ? report.lifetime : totals[output.id])
    output.classList.toggle('long', output.textContent.length > 6)
  }
  const coverage = find('#coverage')
  coverage.hidden = recorded.length === period
  coverage.textContent = recorded.length
    ? 'Totals cover ' + recorded.length + ' of ' + period + ' days. Gaps have no recorded data.'
    : 'No requests recorded in this period. Choose a longer period or check back later.'
  for (const section of document.querySelectorAll('.traffic, .files, #results details')) {
    section.hidden = !recorded.length
  }
  if (!recorded.length) return
  chart(days)
  requests('#images', totals, [['builder', 'Update Manager'], ['throw', 'Royal Twenty-one'], ['reel', 'Reel rendering']])
  requests('#clips', totals, [['carousel', 'Arrowz carousel'], ['selection', 'Card selection']])
  table(days)
}

controls.addEventListener('click', event => {
  if (event.target.tagName !== 'BUTTON') return
  period = Number(event.target.value)
  render()
})

async function load() {
  controls.disabled = refresh.disabled = true
  status.textContent = 'Reading totals…'
  try {
    const response = await fetch('/report', { headers: { 'X-RR-Report': '1' }, signal: AbortSignal.timeout(9000) })
    if (!response.ok) throw Error()
    report = await response.json()
    if (report.source === 'unconfigured') {
      status.textContent = 'Not connected'
      notice('Connect your counters', 'Set the read-only Upstash credentials in .env.stats.local as described in the README, then restart npm run stats. For fictional data, run npm run stats -- --sample.')
      return
    }
    const source = { sample: 'Fictional sample', local: 'Local test data', production: 'Production' }[report.source]
    const time = new Date().toLocaleTimeString('en-US', {
      timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit',
    })
    status.replaceChildren(element('b', source), ' · ' + time + ' ET')
    render()
    controls.disabled = false
  } catch {
    find('#results').hidden = true
    status.textContent = 'Disconnected'
    notice('Couldn’t read the totals', 'Check the local server and its connection to the counters, then try Refresh totals.')
  } finally {
    refresh.disabled = false
  }
}
refresh.addEventListener('click', load)
load()
