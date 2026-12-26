import { useEffect, useState } from 'react'
import type { Inspect } from '../data/chapters'
import { Capture, Clip, Next, Scene } from './Media'

const turn = [
  ['confirm', 'Confirm the bets', 'Both players bet $100. The projector waits while the players confirm on the touchscreen.', 'Deal the cards', 'Confirm bets'],
  ['action', 'Red has 15', 'Blue has 20. I turn the projector into a set of targets. The next dart can choose Hit, Double or Stand.', 'Throw at Stand', 'Red to throw'],
  ['stand', 'Stand lands', 'The projector lights up Stand and the scoreboard acknowledges it. Red is still the active player until the dart comes out.', 'Remove the dart', 'Waiting for removal'],
  ['advance', 'Blue takes the turn', 'The target clears. The projector changes team color and the scoreboard puts Blue first. What if Red meant to hit?', 'Correct the last throw', 'Blue to throw'],
  ['action', 'Back to Red’s decision', 'Correcting a throw has to restore the hand, the targets and the active player together. Here’s Red’s original 15 again.', 'Throw at Hit', 'Red to throw'],
  ['hit', 'Pick a moving card', 'This time Red chose Hit. The next dart picks a card from the moving grid. The scoreboard still has Red up because the turn hasn’t ended.', 'Replay the turn', 'Red selects a card'],
]
const screens = [
  ['touch', 'Touchscreen'], ['table', 'Projector'], ['tv', 'Scoreboard'],
]

export function Throw({ inspect, still }: { inspect: Inspect, still: boolean }) {
  const [step, advance] = useState(0)
  const [screen, select] = useState(1)
  const [play, run] = useState(false)
  const [key, title, message, action, status] = turn[step]
  const summary = step > 0 && screen === 0
  const playing = play && !still
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (document.querySelector('dialog[open]')) {
        run(false)
        return
      }
      if (step === turn.length - 2) run(false)
      advance(step + 1)
    }, 4800)
    return () => window.clearTimeout(timer)
  }, [playing, step])
  function go(index: number) {
    run(false)
    advance(index)
  }
  return <Scene title={title} label="Royal Twenty-one · Darts Standard" display={<>
    {summary ? <div className="input-state">
      <span>Touchscreen · state summary</span><strong>{status}</strong><span>Text reconstruction</span>
    </div> : <Capture name={'turn-' + key + '-' + screens[screen][0]} alt={screens[screen][1] + '. ' + message}
      caption={screens[screen][1] + ' · development capture'} />}
    <div className="feeds" role="group" aria-label="Choose a display">
      {screens.map(([file, label], i) => <button key={file} aria-pressed={i === screen} onClick={() => select(i)}>
        {i === 0 && step !== 0 ? <span>{status}</span> :
          <img src={'/exhibits/turn-' + key + '-' + file + '.webp'} alt="" />}
        {label}
      </button>)}
    </div>
  </>}>
    <p role="status">{message}</p>
    <div className="scrub">
      <button disabled={!step} onClick={() => go(step-1)}>Previous</button>
      <span>{step+1} / {turn.length}</span>
      {!still && <button onClick={() => {
        if (step === turn.length - 1) advance(0)
        run(!playing)
      }}>{playing ? 'Pause' : 'Play turn'}</button>}
    </div>
    <Next onClick={() => go((step+1) % turn.length)}>{action}</Next>
    <p className="annotation">I recorded the displays with fictional players and simulated throws.
      After betting, the controller preview only reports state, so I’ve summarized it in text.
      Each step shows the same event across displays.</p>
    <Clip name="selection" label="Watch card selection" still={still}
      description="Cards move across the projection. A simulated dart selects one, the other cards dim and the table returns." />
    <Next onClick={() => inspect('axes')}>Compare an axe throw</Next>
  </Scene>
}

const strikes = [
  ['Bullseye', 5, 50, 50], ['Outer ring', 1, 87, 56], ['Miss', 0, 10, 10],
] as const
export function Axes({ inspect }: { inspect: Inspect }) {
  const [point, aim] = useState(0)
  const [state, change] = useState(0)
  const [, score, x, y] = strikes[point]
  return <Scene title="One axe, many readings" label="Krazy Axes · simplified model"
    display={<div className="axis-demo">
      <div className="rings" aria-hidden>{state > 0 && <i style={{ left:x+'%', top:y+'%' }} />}</div>
      <div className="venue-title">Throws recorded <b>{state ? 1 : 0}</b></div>
      <div className="venue-title">Points <b>{state ? score : '–'}</b></div>
    </div>}>
    <p>An axe can stay in the board across several camera frames. Adapting a game means
      separating a new throw from a repeated sighting, even when it scores zero.</p>
    <div className="choices" role="group" aria-label="Simulated impact">
      {strikes.map(([name],i) => <button key={name} aria-pressed={point === i} onClick={() => {
        aim(i); change(0)
      }}>{name}</button>)}
    </div>
    <p role="status">{[
      'The target is clear. The next detection counts as a throw.',
      'One throw recorded for ' + score + (score === 1 ? ' point.' : ' points.') + ' The axe is still there.',
      'The same axe appears again. The count stays at one until the target clears.',
      'The axe is gone. The detector can accept another throw.',
    ][state]}</p>
    <Next onClick={() => change((state+1)%4)}>
      {['Simulate impact','Read the next frame','Remove the axe','Reset example'][state]}
    </Next>
    <p className="annotation">This example uses fictional scores. The Royal Twenty-one port
      still needs testing on Axes hardware.</p>
    <Next onClick={() => inspect('interfaces')}>Compare touchscreens</Next>
  </Scene>
}
