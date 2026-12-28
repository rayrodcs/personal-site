import { useState } from 'react'
import { FiDownload } from 'react-icons/fi'
import { Next, Scene } from './Media'
import { brief, type RoutePlan } from './courier'

const initial = { distance: 3, battery: 4 }
const concept = 'A robot delivers one parcel across the rooftops and returns to its charger.'
export function Sketchbook() {
  const [idea, edit] = useState(concept)
  const [plan, set] = useState(initial)
  const [previous, remember] = useState<RoutePlan>()
  const [review, show] = useState(false)
  const { distance, battery } = plan
  const { required, result, reachable, suggestion, reason, check } = brief(plan)
  const rule = 'Start at the charger with ' + battery + ' units. Deliver to roof ' + distance +
    ' and return. Each hop costs one unit.'
  const exportText = ['Rooftop courier', 'Fictional design exercise', idea, rule,
    'Win when the courier is back at the charger after delivery.', result, 'Acceptance test', check].join('\n\n')
  function change(route: RoutePlan) {
    remember(undefined)
    set(route)
  }
  return <Scene title={review ? 'What counts as a win?' : 'Can it get home?'} label="Fictional exercise · scripted suggestions"
    display={<div className="folio">
      <div className="drawing">
        <span>RR / Rooftop courier</span>
        <svg viewBox="0 0 288 96" role="img" aria-label={'Charger to roof ' + distance + ' and back. ' + required + ' hops.'}>
          {[0,1,2,3,4].map(i => <g key={i} transform={'translate(' + (i*60+2) + ' 0)'}>
            <path fill={i === distance ? '#b84a35' : '#1a355a'} d="M0 54h44v6h-3v20H3V60H0z" />
            <path fill="#ffd174" d="M8 64h6v8H8z M19 64h6v8h-6z M30 64h6v8h-6z" />
            <text textAnchor="middle" x="22" y="94" fontSize="12" fill="currentColor">{i || 'Base'}</text>
            {i < distance && <path d="M24 46q30 -46 60 0" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />}
          </g>)}
          <path fill="#1a355a" d="M12 38h4v-6h6v-4h4v4h6v6h4v12h-4v4h-4v-4h-8v4h-4v-4h-4z" />
          <path fill="#ffca3a" d="M17 40h4v4h-4z M27 40h4v4h-4z" />
          <g transform={'translate(' + distance*60 + ' 0)'}>
            <path fill="#b84a35" d="M14 38h20v16H14z" /><path fill="#ffd174" d="M22 38h4v16h-4z" />
          </g>
        </svg>
      </div>
      <h3>{review ? 'Engineering brief' : 'Route check'}</h3>
      {review && <p>{idea}</p>}
      <p>{rule}</p>
      <p className="verdict" role="status">{result}</p>
      {review && <><h3>Acceptance test</h3><p>{check}</p></>}
    </div>}>
    {review ? <>
      <p>I’d count it as a win if the robot makes it back on its last bit of
        charge. The test in the brief checks that case and what happens with
        one unit less.</p>
      <a className="action" download="rooftop-courier.txt"
        href={'data:text/plain;charset=utf-8,' + encodeURIComponent(exportText)}><FiDownload aria-hidden /> Save the brief</a>
      <Next onClick={() => show(false)}>Revise the rules</Next>
    </> : <>
      <label className="idea">Pitch the courier game
        <textarea value={idea} rows={3} maxLength={180} onChange={e => edit(e.target.value)} />
      </label>
      <div className="parameters">
        <label>Delivery roof <output>{distance}</output>
          <input type="range" min="1" max="4" value={distance} onChange={e => change({ battery, distance:+e.target.value })} />
        </label>
        <label>Battery <output>{battery}</output>
          <input type="range" min="2" max="9" value={battery} onChange={e => change({ distance, battery:+e.target.value })} />
        </label>
      </div>
      <p>{previous ? 'Rule changed. ' + result : reason}</p>
      <div className="controls">
        <button className="action" onClick={() => {
          if (previous) change(previous)
          else { remember(plan); set(suggestion) }
        }}>{previous ? 'Undo suggestion' : 'Apply suggestion'}</button>
        <button onClick={() => { change(initial); edit(concept) }}>Reset</button>
      </div>
      <button className="action" onClick={() => show(true)} disabled={!reachable || !idea.trim()}>Review the brief →</button>
      <p className="annotation">Only the sliders affect the suggestions. Your pitch stays in this tab
        and never goes to an AI model. {!idea.trim() ? 'Enter a pitch to review the brief.'
        : !reachable && 'The robot needs enough charge to get home before you can review the brief.'}</p>
    </>}
  </Scene>
}
