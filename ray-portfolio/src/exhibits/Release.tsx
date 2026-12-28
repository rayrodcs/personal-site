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
    <p>My manager needed a way to put a release together without opening a
      terminal. I built this tool so he could pick the versions he wanted to
      update and package just the files that changed.</p>
    <div className="choices" role="group" aria-label="Package type">
      <button aria-pressed={!full} onClick={() => choose(false)}>Incremental</button>
      <button aria-pressed={full} onClick={() => choose(true)}>Full install</button>
    </div>
    <p role="status">{full
      ? 'A new dependency or an unsupported starting version can rule out a patch. A full install sets a new baseline for later updates.'
      : 'This patch works on three older versions. The builder compares each one with the new release and packages the differences. Newer installers support up to five starting versions per package.'}</p>
    <details>
      <summary>From USB to online releases <FiPlus aria-hidden /></summary>
      <p>My manager can publish the exact package we tested. Each lane verifies
        the signed manifest and checks the download against the listed digest
        before installing. If the venue is offline, we can still use a USB drive.</p>
      <p>I extended the builder beyond Darts Standard. XL and Arrowz share code, so
        the builder has to assemble the right assets and check compatibility for each product.</p>
    </details>
    <Next onClick={() => inspect('rollout')}>Update three lanes</Next>
  </Scene>
}

const rollout = [
  ['Check each lane', 'Stage the update', 'The two patches are 20 MB and 15 MB. A full install is 300 MB. Each lane starts from its own installed version.'],
  ['Lane 3 lost its connection', 'Restart lanes 1 and 2', 'The first two lanes have verified their downloads. Neither has confirmed v3 yet. Lane 3 disconnected before installing.'],
  ['Did the update take?', 'Check running versions', 'I know the files made it to both lanes. Now I need the app on each one to restart and tell me which version it’s running.'],
  ['Two lanes confirmed', 'Reconnect and retry lane 3', 'Lane 3 is still on v1. The coordinator can retry that lane without restarting the others.'],
  ['Lane 3 is restarting', 'Verify lane 3', 'Lane 3 has its update. The other two keep running v3 while the operator waits for confirmation.'],
  ['All three are running v3', 'Reset the venue', 'Lane 3 came back on v3. We didn’t have to touch the first two lanes again.'],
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
  ['current2', '100% copied. Is it running?', 'The USB copy is done, but lane 04 still reports the old version, 1.12.5.'],
  ['current3', 'Waiting for startup', 'Lane 04 is restarting. At this point I’m waiting for the app to check back in.'],
  ['current4', 'Lane 04 is back', 'The app reports 1.12.6. Now I know the new version is running.'],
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
    <p>I captured these screens during two test runs with simulated hardware.
      Try switching between a USB update on one lane and a full install across the venue.</p>
    <Next onClick={() => inspect('recovery')}>Find the failures</Next>
  </Scene>
}

function Recovery({ inspect }: Props) {
  const [issue, select] = useState(0)
  return <Scene title="What can I safely retry?" label="Operator UI · simulated failures"
    display={<Capture name="attention" caption="Separate test run · needs attention"
      alt="The venue filter isolates failed lanes 05, 13 and 21 and offers Retry failed lanes." />}>
    <p>Here I’ve filtered the list down to the three lanes that failed.
      What’s safe to retry depends on how far each one got.</p>
    <div className="choices" role="group" aria-label="Failure point">
      {['Download','Mid-install','After install'].map((label,i) =>
        <button key={i} aria-pressed={i === issue} onClick={() => select(i)}>{label}</button>)}
    </div>
    <p role="status">{[
      'If the download stops or the package fails validation, the installer hasn’t touched the running files. I can retry just that lane.',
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
