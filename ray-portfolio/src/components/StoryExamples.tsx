import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { VisitTotal } from './visits'
import { FiArrowRight, FiRotateCcw, FiPause, FiPlay } from 'react-icons/fi'
import { ProjectLink, type Navigation } from './ProjectLink'
import { layers, mountStreet, type Layer } from './street'
import { roomImage } from './camera'
import { destinations, workshop, type RoomId } from '../data/neighborhood'

type Props = Pick<Navigation, 'open'> & {
  id: RoomId, still: boolean, away: boolean, onError: () => void, inspect?: () => void
}

function InspectProp({ position, inspect, label }: Pick<Props, 'inspect'> & { position: string, label: string }) {
  return <div className={'device-link ' + position}>
    <button id="prop-inspect" onClick={inspect}><span className="hint">{label}</span></button>
  </div>
}

function Plate({ id, onError, children }: Pick<Props, 'id' | 'onError'> & { children: ReactNode }) {
  return <div className="plate">
    <picture>
      <source media="(max-width: 850px)" srcSet={roomImage(id, true)} />
      <img src={roomImage(id, false)} alt="" onError={onError} fetchPriority="high" />
    </picture>
    <div className="props">{children}</div>
  </div>
}

function Advance({ reset, action, children }: { reset: boolean, action: () => void, children: ReactNode }) {
  return <button className="action" onClick={action}>
    {children} {reset ? <FiRotateCcw aria-hidden /> : <FiArrowRight aria-hidden />}
  </button>
}

const steps = [
  ['Update all lanes', 'In this fictional example, two patches total 35 MB. A full install takes 300 MB. Lane 2 only needs the last patch.'],
  ['Reconnect and retry lane 3', 'Lanes 1 and 2 reached v3. Lane 3 lost its connection and is still running v1.'],
  ['Reset example', 'Lane 3 caught up with both patches. All three confirmed v3 after restart.'],
]
const account = [
  ['Register at the venue', 'A fictional player, Sam, registers through the existing point-of-sale system.'],
  ['Record a result', 'Sam finishes a session with 240 points.'],
  ['Link to the account', 'The session result is stored in SQL and associated with Sam’s account.'],
  ['Open online scorecard', 'Sam can see the same 240 points on a personal scorecard at home.'],
]

export function Office(props: Props) {
  const web = props.id === 'customer-accounts'
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const reset = step === (web ? 3 : 2)
  const advance = () => {
    setBusy(!props.still && !web && !reset)
    setStep(reset ? 0 : step + 1)
  }
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setBusy(false), 800)
    return () => window.clearTimeout(timer)
  }, [busy, step])
  const active = busy && !props.still
  return <>
    <Plate {...props}>
      <div className="monitors">
        {[1, 2, 1].map((version, index) => {
          const offline = step === 1 && index === 2
          const ready = step > 0 && !offline
          const installing = active && (step === 1 || index === 2)
          return <div key={index} className={(!web && offline ? 'offline ' : '') + (installing ? 'installing' : '')}>
            {web ? <>
              <span>{['Venue', 'Session', 'Web'][index]}</span>
              <b>{['Sam', step >= 1 ? '240' : '–', step >= 3 ? '240' : '–'][index]}</b>
              <span>{['Account', step >= 2 ? 'Linked' : step === 1 ? 'Points' : 'Waiting', 'Scorecard'][index]}</span>
            </> : <>
              <span>Lane {index + 1}</span>
              <b>v{ready ? 3 : version}</b>
              <span>{offline ? 'Offline' : ready ? 'Updated' : version === 2 ? '15 MB' : '20 + 15 MB'}</span>
              {installing && <i aria-hidden />}
            </>}
          </div>
        })}
      </div>
      {!web && <InspectProp position="desk" inspect={props.inspect} label="Explore the update manager" />}
      <div className={web ? 'device-link desk' : 'device-link laptop'}>
        <ProjectLink id={web ? 'software-distribution' : 'customer-accounts'} origin="prop" open={props.open}>
          <span className="hint">{web ? 'Release manager' : 'Player scorecards'}</span>
        </ProjectLink>
      </div>
      {web && <div className="scorecard" aria-hidden>{step === 0 ? 'Register' : 'Sam'}<b>{step === 3 ? '240 pts' : '–'}</b></div>}
      <i className="key-light" />
    </Plate>
    <div className="demo">
      <h2>{web ? 'Follow a player’s result' : 'Three lanes, one release'}</h2>
      <p role="status">{web ? account[step][1] : steps[step][1]}</p>
      <Advance reset={reset} action={advance}>
        {web ? reset ? 'Reset example' : account[step + 1][0] : steps[step][0]}
      </Advance>
    </div>
  </>
}

const experiments = ['Scoring', 'Timing', 'Calibration']
function ArcadeDemo({ open, id, onError, inspect }: Props) {
  const [mode, setMode] = useState(0)
  const [hit, setHit] = useState<{ x: number, y: number }>()
  const [fixed, setFixed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const score = hit ? Math.max(0, 5 - Math.floor(Math.hypot(hit.x - 50, hit.y - 50) / 10)) : 0
  const ready = playing || fixed
  const blocked = mode === 2 && !ready
  return <>
    <Plate id={id} onError={onError}>
      <button className="target" aria-label="Try a hit on the target. Enter aims at the center."
        onClick={event => {
          const box = event.currentTarget.getBoundingClientRect()
          setMode(0)
          // The arrow above the rings and keyboard activation both try a center hit.
          const aimed = event.detail && event.clientY >= box.top
          setHit(aimed ? { x: (event.clientX-box.left)*100/box.width, y: (event.clientY-box.top)*100/box.height } : {x:50,y:50})
        }}>
        {mode === 0 && hit && <><i style={{ left:hit.x+'%', top:hit.y+'%' }} /><b>{score} pts</b></>}
        {mode === 1 && <b>{fixed ? 'Ready' : 'Waiting'}</b>}
        {mode === 2 && <b>{blocked ? 'No canvas' : 'Calibrated'}</b>}
      </button>
      <span className="touch-display">{mode === 0 ? hit ? score + ' pts' : 'Aim'
        : mode === 1 ? fixed ? 'Ready' : 'Next' : playing ? 'Game' : 'Idle'}</span>
      <InspectProp position="controller" inspect={inspect} label="Follow a throw" />
      <div className="device-link cabinet">
        <ProjectLink id="animation-rendering" origin="prop" open={open}>
          <span className="hint">Animation playback</span>
        </ProjectLink>
      </div>
    </Plate>
    <div className="demo">
      <div className="choices">
        {experiments.map((label, i) => <button key={label} aria-pressed={mode === i}
          onClick={() => { setMode(i); setFixed(false); setPlaying(false) }}>{label}</button>)}
      </div>
      {mode === 0 ? <>
        <p role="status">{hit ? 'Hit at ' + Math.round(hit.x) + '% across and ' + Math.round(hit.y) +
          '% down. Both displays show ' + score + (score === 1 ? ' point.' : ' points.')
          : 'Tap a ring on the projector. In this example the center scores five points, the outer ring one.'}</p>
        <button className="action" onClick={() => setHit(hit ? undefined : { x: 50, y: 50 })}>
          {hit ? 'Reset target' : 'Try a center hit'} <FiArrowRight aria-hidden />
        </button>
      </> : mode === 1 ? <>
        <p role="status">{fixed ? 'With the handshake, the game waits for both displays before starting the next turn.'
          : 'A late reply leaves the projector behind while the touchscreen moves on.'}</p>
        <Advance reset={fixed} action={() => setFixed(!fixed)}>{fixed ? 'Replay the delay' : 'Use the handshake'}</Advance>
      </> : <>
        <p role="status">{blocked ? 'On the idle screen, calibration has no canvas to draw on.'
          : fixed ? 'After the fix, calibration works from either starting screen.'
          : 'Once a game starts, its canvas is available for calibration.'}</p>
        <div className="choices">
          <button onClick={() => setPlaying(!playing)}>{playing ? 'Start from idle' : 'Start in a game'}</button>
          <button aria-pressed={fixed} onClick={() => setFixed(!fixed)}>{fixed ? 'Undo fix' : 'Apply fix'}</button>
        </div>
      </>}
    </div>
  </>
}

function Playback(props: Props) {
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [all, setAll] = useState(false)
  const running = playing && !props.still && !props.away
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setFrame(f => (f + 1) % 6), 200)
    return () => window.clearInterval(timer)
  }, [running])
  return <>
    <Plate {...props}>
      <div className="device-link projection">
        <ProjectLink id="physical-scoring" origin="prop" open={props.open}><span className="hint">Device integration</span></ProjectLink>
      </div>
      <div className="playback"><span className="ship" style={{backgroundPositionX: frame * 20 + '%'}} /></div>
      <InspectProp position="cabinet" inspect={props.inspect} label="Inspect the reels" />
    </Plate>
    <div className="demo">
      <h2>Inside the cabinet</h2>
      <div className="film">
        {Array.from({length: 6}, (_, i) => <button className="ship" key={i}
          style={{backgroundPositionX: i * 20 + '%'}} aria-label={'Frame ' + (i + 1)}
          aria-pressed={frame === i} onClick={() => { setPlaying(false); setFrame(i) }} />)}
        {!props.still && <button aria-label={running ? 'Pause playback' : 'Play frames'}
          onClick={() => setPlaying(!playing)}>{running ? <FiPause /> : <FiPlay />}</button>}
      </div>
      <p role="status">{all ? 'Preloading four example games would load all 24 frames at startup.'
        : 'Choosing this game loads its six frames. The other three games can wait.'}</p>
      <Advance reset={all} action={() => setAll(!all)}>{all ? 'Load selected game' : 'Compare preloading all'}</Advance>
    </div>
  </>
}

export function Arcade(props: Props) {
  return props.id === 'physical-scoring' ? <ArcadeDemo {...props} /> : <Playback {...props} />
}

export function Roof(props: Props) {
  const [angle, setAngle] = useState(30)
  const radians = angle * Math.PI / 180
  return <>
    <Plate {...props}>
      <div className="orbiter">
        <div style={{ transform: 'rotate(' + angle + 'deg)' }} />
      </div>
      <i className="beacon" />
    </Plate>
    <div className="demo">
      <label htmlFor="yaw">Simulated turn in one second</label>
      <div className="turn">
        <input id="yaw" type="range" min="-180" max="180" step="5" value={angle}
          aria-valuetext={angle + ' degrees'} onChange={event => setAngle(+event.target.value)} />
        <output htmlFor="yaw">{angle}°</output>
      </div>
      <p>Starting from north, the gyro reads {angle}°/s. A unit magnetic field along north
        reads ({Math.cos(radians).toFixed(2)}, {(-Math.sin(radians)).toFixed(2)}) in the
        rotating frame. GPS position stays fixed in this simplified model.</p>
    </div>
  </>
}

export function Workshop(props: Props) {
  if (props.id === 'concept-handoff') return <>
    <Plate {...props}>
      <div className="device-link mini">
        <ProjectLink id={workshop} origin="prop" open={props.open}>
          <img src="/neighborhood/desktop-still.webp" alt="" />
          <span className="hint">Inspect the street</span>
        </ProjectLink>
      </div>
      <InspectProp position="notebook" inspect={props.inspect} label="Open the sketchbook" />
    </Plate>
    <div className="demo">
      <h2>Rooftop courier</h2>
      <p>Pick a rooftop and see if the robot has enough charge to make the
        round trip. The suggestions are scripted and run in your browser.</p>
    </div>
  </>
  return <StreetInspector {...props} />
}

function StreetInspector(props: Props) {
  const visits = useContext(VisitTotal)
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ReturnType<typeof mountStreet> | null>(null)
  const [hidden, setHidden] = useState<Layer[]>([])
  const [areas, setAreas] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [paused, pause] = useState(false)
  const [failed, fail] = useState(false)
  const still = props.still || paused
  useLayoutEffect(() => {
    player.current = mountStreet(canvas.current!, 'desktop', { open: false, paused: true }, () => fail(true))
    return () => player.current?.dispose()
  }, [])
  useLayoutEffect(() => {
    player.current?.set({ open: false, paused: still, hidden, visits })
  }, [hidden, still, visits])
  return <>
    <Plate {...props}>
      <button className={'mini' + (zoom ? ' expanded' : '')} aria-pressed={zoom}
        aria-label="Enlarge the workshop monitor" onClick={() => setZoom(!zoom)}>
        <span>
        <img src="/neighborhood/desktop-still.webp" alt="" />
        <canvas width="836" height="522" ref={canvas} aria-hidden hidden />
        {areas && destinations.map(({id, area: {desktop: [x, y, w, h]}}) =>
          <i key={id} style={{left:x/8.36+'%', top:y/5.22+'%', width:w/8.36+'%', height:h/5.22+'%'}} />)}
        </span>
      </button>
      {!zoom && <div className="device-link notebook">
        <ProjectLink id="concept-handoff" origin="prop" open={props.open}>
          <span className="hint">Idea sketchbook</span>
        </ProjectLink>
      </div>}
    </Plate>
    <div className="demo">
      <h2>Inside the canvas</h2>
      {failed ? <p>The live layers couldn’t load. The story below explains how they fit together.</p> : <>
        <div className="choices">
          {layers.map(layer => <button key={layer} aria-pressed={!hidden.includes(layer)}
            onClick={() => setHidden(hidden.includes(layer) ? hidden.filter(l => l !== layer) : [...hidden, layer])}>
            {layer}
          </button>)}
          <button aria-pressed={areas} onClick={() => setAreas(!areas)}>Link areas</button>
        </div>
        <p>{areas ? 'The outlines show where the HTML links sit over the scene.'
          : 'Toggle a layer to see what it adds. Select the monitor for a closer look.'}</p>
        <div className="controls">
          {!props.still && <button className="action" onClick={() => pause(!paused)}>
            {paused ? 'Play layers' : 'Pause layers'}
          </button>}
          <button className="action" onClick={() => {setHidden([]); setAreas(false); setZoom(false); pause(false)}}>Restore scene</button>
        </div>
      </>}
    </div>
  </>
}
