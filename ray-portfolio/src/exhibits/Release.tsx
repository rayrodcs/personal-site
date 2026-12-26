import { useState } from 'react'
import { FiPlus } from 'react-icons/fi'
import type { Chapter, Inspect } from '../data/chapters'
import { Capture, Next, Scene } from './Media'

type Props = { inspect: Inspect }

function Builder({ inspect }: Props) {
  const [full, choose] = useState(false)
  return <Scene title="From my desk to a lane" label="Desktop application"
    display={<Capture name="builder" portrait caption="Operator guide · sample release"
      alt="The update builder lists the approved version, three compatible starting versions and a USB destination." />}>
    <p>We used to carry the entire app over on a USB drive, even for a one-line change.
      I built a desktop tool so my manager could package an approved release without a terminal.</p>
    <div className="choices" role="group" aria-label="Package type">
      <button aria-pressed={!full} onClick={() => choose(false)}>Incremental</button>
      <button aria-pressed={full} onClick={() => choose(true)}>Full install</button>
    </div>
    <p role="status">{full
      ? 'A new dependency or an unsupported starting version can rule out a patch. A full install sets a new baseline for later updates.'
      : 'Here, three older versions qualify for a patch. I compare their files against the release and package the changes. Newer installers support up to five compatible starting versions per package.'}</p>
    <details>
      <summary>From USB to online releases <FiPlus aria-hidden /></summary>
      <p>I kept the USB path for offline installs. Online, my manager can promote the
        exact package we tested. The lane verifies a signed manifest and checks the
        downloaded bytes against the listed digest before installation.</p>
      <p>I extended the builder beyond Darts Standard. XL and Arrowz share code, so
        the builder has to assemble the right assets and check compatibility for each product.</p>
    </details>
    <Next onClick={() => inspect('rollout')}>Try a mixed venue</Next>
  </Scene>
}

const rollout = [
  ['Check each lane', 'Stage the update', 'The two patches are 20 MB and 15 MB. A full install is 300 MB. Each lane starts from its own installed version.'],
  ['Lane 3 lost its connection', 'Restart lanes 1 and 2', 'The first two lanes have verified their downloads. Neither has confirmed v3 yet. Lane 3 disconnected before installing.'],
  ['Wait for the running version', 'Check running versions', 'A complete file transfer only tells me the bytes arrived. I need a reply from the app after restart.'],
  ['Two lanes confirmed', 'Reconnect and retry lane 3', 'Lane 3 is still on v1. The coordinator can retry that lane without restarting the others.'],
  ['Lane 3 is restarting', 'Verify lane 3', 'Lane 3 has its update. The other two keep running v3 while the operator waits for confirmation.'],
  ['All three are running v3', 'Reset the venue', 'Each machine has reported the requested version. The operator can now tell the whole venue is up to date.'],
]
function Rollout({ inspect }: Props) {
  const [step, advance] = useState(0)
  const [legacy, incompatible] = useState(false)
  const [title, action, message] = rollout[step]
  return <Scene title={title} label="Simulation · fictional sizes"
    display={<div className="venue">
      <div className="venue-title">Venue update <b>Target v3</b></div>
      {[1, 2, 1].map((start, i) => {
        const offline = i === 2 && step > 0 && step < 4
        const confirmed = step >= (i === 2 ? 5 : 3)
        const path = i === 2 && legacy ? 'Full · 300 MB' : start === 2 ? 'v2 → v3 · 15 MB' : 'v1 → v2 → v3 · 35 MB'
        return <div className={'lane' + (offline ? ' dropped' : confirmed ? ' verified' : '')} key={i}>
          <strong>Lane 0{i+1}</strong><span>{path}</span>
          <b>{offline ? 'Offline · v1' : confirmed ? 'Confirmed · v3' :
            step === 0 ? 'Running v' + start : step === 1 ? 'Verified' : 'Restarting'}</b>
        </div>
      })}
      <div className="venue-title">{step < 3 ? 0 : step < 5 ? 2 : 3} of 3 confirmed</div>
    </div>}>
    <p role="status">{message}</p>
    {step === 0 && <label className="switch">
      <input type="checkbox" checked={legacy} onChange={e => incompatible(e.target.checked)} />
      Give lane 3 an older, incompatible installer
    </label>}
    {legacy && <p>Lane 3 needs a separate full install. This example groups both installation paths to show the difference.</p>}
    <div className="controls">
      <Next onClick={() => advance((step+1) % rollout.length)}>{action}</Next>
      {step > 0 && step < 5 && <button onClick={() => advance(0)}>Reset</button>}
    </div>
    <details>
      <summary>Why two patches? <FiPlus aria-hidden /></summary>
      <p>Each lane looks for a compatible path with the fewest bytes. If two routes
        cost the same, the one with fewer installs wins. The operator can still choose a full install.</p>
    </details>
    <Next onClick={() => inspect('delivery')}>See the real console</Next>
  </Scene>
}

const usb = [
  ['current2', '100% copied. Is it running?', 'Lane 04 has every byte of the USB update. It’s still reporting the old version, 1.12.5.'],
  ['current3', 'Waiting for startup', 'The operator sees Restarting while the new application starts. Losing contact here is different from losing a download.'],
  ['current4', 'The new version answered', 'The running application reports 1.12.6. Now the operator has a confirmation.'],
]
const lan = [
  ['all0', 'One download for the venue', 'In this full installation, the coordinating lane downloads the release. The other eleven queue up.'],
  ['all2', 'Busy lanes can wait', 'Lane 01 is waiting to go idle. The coordinator can still transfer the package to lane 02 on the local network.'],
  ['all3', 'Different lanes, different stages', 'Two lanes have confirmed. One is restarting while the next transfer is already underway.'],
  ['all6', 'One reply left', 'Lane 04, the coordinator, is restarting. The operator can see eleven confirmations.'],
  ['all7', 'Twelve confirmations', 'The coordinator is back on 1.12.6. This simulated venue has finished the full installation.'],
]
function Delivery({ inspect }: Props) {
  const [venue, select] = useState(false)
  const [step, advance] = useState(0)
  const sequence = venue ? lan : usb
  const [file, title, caption] = sequence[step]
  return <Scene title={title} label="Operator UI · simulated hardware"
    display={<>
      <Capture name={'lane-' + file} alt={caption} caption={venue ? 'Full install · local network' : 'Incremental USB update'} />
      <div className="scrub">
        <button disabled={!step} onClick={() => advance(step-1)}>Previous</button>
        <span>{step+1} / {sequence.length}</span>
        <button onClick={() => advance((step+1) % sequence.length)}>{step === sequence.length - 1 ? 'Replay' : 'Next step'}</button>
      </div>
    </>}>
    <div className="choices" role="group" aria-label="Installation path">
      {['One lane · USB','Venue · LAN'].map((label,i) => <button key={label} aria-pressed={venue === !!i}
        onClick={() => { select(!!i); advance(0) }}>{label}</button>)}
    </div>
    <p role="status">{caption}</p>
    <p>These are two separate runs of the operator software in a test environment.
      I stepped through the states so you can see what the operator knows at each point.</p>
    <Next onClick={() => inspect('recovery')}>Find the failures</Next>
  </Scene>
}

function Recovery({ inspect }: Props) {
  const [issue, select] = useState(0)
  return <Scene title="What can I safely retry?" label="Operator UI · simulated failures"
    display={<Capture name="attention" caption="Separate test run · needs attention"
      alt="The venue filter isolates failed lanes 05, 13 and 21 and offers Retry failed lanes." />}>
    <p>I gave the operator a way to filter down to the lanes that need attention.
      What I do next depends on how far the installer got.</p>
    <div className="choices" role="group" aria-label="Failure point">
      {['Download','Mid-install','After install'].map((label,i) =>
        <button key={i} aria-pressed={i === issue} onClick={() => select(i)}>{label}</button>)}
    </div>
    <p role="status">{[
      'If the transfer breaks or the package fails validation, the lane hasn’t replaced the running files. I can retry the transfer independently.',
      'Before changing files, the incremental installer saves the affected files and records recovery information. Startup checks for unfinished work before launching the game.',
      'A lane can restore its last successful incremental backup if it matches the request. Each lane restores its own prior version. Full installs don’t have this rollback path.',
    ][issue]}</p>
    <Next onClick={() => inspect('rollout')}>Replay the interruption</Next>
  </Scene>
}

export function Release({ chapter, inspect }: Props & { chapter: Chapter }) {
  if (chapter === 'build') return <Builder inspect={inspect} />
  if (chapter === 'rollout') return <Rollout inspect={inspect} />
  if (chapter === 'delivery') return <Delivery inspect={inspect} />
  return <Recovery inspect={inspect} />
}
