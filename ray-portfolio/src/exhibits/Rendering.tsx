import { useEffect, useState } from 'react'
import { FiPlus } from 'react-icons/fi'
import type { Inspect } from '../data/chapters'
import { Clip, Magnify, Next, Scene } from './Media'

type Props = { still: boolean, inspect: Inspect }

export function Frames({ still, inspect }: Props) {
  const [frame, seek] = useState(39)
  const [trimmed, trim] = useState(true)
  const [play, run] = useState(false)
  const [failed, fail] = useState(false)
  const playing = play && !still && !failed
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => seek(f => (f+1) % 121), 80)
    return () => window.clearInterval(timer)
  }, [playing])
  return <Scene title="The pixels I didn’t need" label="Hit the Jackpot · center reel"
    display={<div className="reel-desk">
      <div className={'reel' + (trimmed ? ' trimmed' : '')}>
        <div className="footprint" />
        {failed ? <p role="status">Frame preview unavailable</p> :
          <div className="window"><img src="/exhibits/reel.webp" alt="Current slot reel frame at its original offset"
            onError={() => fail(true)} style={{left: -100*(frame%11)+'%', top: -100*Math.floor(frame/11)+'%'}} /></div>}
        <span>{trimmed ? '156 × 272' : '500 × 500'}</span>
      </div>
      <div className="scrub">
        {!still && <button disabled={failed} onClick={() => run(!play)}>{playing ? 'Pause' : 'Play'}</button>}
        <input type="range" aria-label="Reel frame" min="1" max="121" value={frame+1}
          onChange={e => { run(false); seek(+e.target.value-1) }} />
        <output>{frame+1} / 121</output>
      </div>
    </div>}>
    <p>Each of the three reels used 121 square frames. I stored a smaller rectangle
      and drew it back at the original offset. Toggle the outline and watch the artwork stay put.</p>
    <div className="choices" role="group" aria-label="Stored area">
      <button aria-pressed={!trimmed} onClick={() => trim(false)}>Original</button>
      <button aria-pressed={trimmed} onClick={() => trim(true)}>Trimmed</button>
    </div>
    <p className="measure"><strong>{trimmed ? '62.5' : '346.2'} MiB</strong> of raw RGBA pixels across all three sheets</p>
    <details>
      <summary>How I checked the saving <FiPlus aria-hidden /></summary>
      <p>Originally each frame was 500 × 500 pixels. The sides now use 171 × 272 each,
        the center 156 × 272. Multiply by 121 frames and four bytes per pixel.
        That’s about 82% fewer bytes for these sheets.</p>
      <p>Comparing the original frames with the restored ones showed the same visible
        pixels across all 363 frames. This page uses a scaled sample. The calculation
        excludes browser overhead, GPU memory and compressed file sizes.</p>
    </details>
    <Next onClick={() => inspect('interfaces')}>See the touchscreen redesign</Next>
  </Scene>
}

const products = [
  ['standard', 'Darts Standard', 'In the 2025 layout, players scrolled through categories above two team controls. I added category shortcuts and made team requirements visible on the games.'],
  ['xl', 'Darts XL', 'Hit the Jackpot used to be one tile in a scrolling grid. I added a larger preview so players could see the game in action before choosing it.'],
  ['arrowz', 'Arrowz', 'Arrowz and XL shared the same scrolling grid, with artwork specific to each product. I kept that distinction when I added the carousel and video previews.'],
  ['axes', 'Axes', 'I brought the category shortcuts and denser rows to the axe lanes while keeping the game’s original proportions and team restrictions.'],
]
function Compare({ product, name }: { product: string, name: string }) {
  const [position, move] = useState(46)
  const [missing, fail] = useState(false)
  if (missing) return <p role="status">This comparison couldn’t load.
    {' '}<button className="action" onClick={() => fail(false)}>Retry images</button></p>
  return <>
    <div className="comparison">
      <img alt={name + ' redesigned touchscreen'} src={'/exhibits/'+product+'-after.webp'} onError={() => fail(true)} />
      <img alt={name + ' original touchscreen'} src={'/exhibits/'+product+'-before.webp'} onError={() => fail(true)}
        style={{clipPath:'inset(0 ' + (100-position) + '% 0 0)'}} />
      <i style={{left: position+'%'}} />
      <input type="range" aria-label="Reveal original interface" aria-valuetext={position+'% original'}
        value={position} onChange={e => move(+e.target.value)} />
    </div>
    <div className="scrub">
      <button aria-pressed={position === 100} onClick={() => move(100)}>Before</button>
      <button aria-pressed={position > 0 && position < 100} onClick={() => move(50)}>Compare</button>
      <button aria-pressed={!position} onClick={() => move(0)}>After</button>
    </div>
    <p className="annotation">Development captures · drag the divider or choose a view</p>
    <div className="controls annotation">
      <Magnify name={product+'-before'} label="Original" alt={name+' original touchscreen'} />
      <Magnify name={product+'-after'} label="Redesign" alt={name+' redesigned touchscreen'} />
    </div>
  </>
}
export function Interfaces({ performance, inspect, still }: Props & { performance: boolean }) {
  const [index, select] = useState(0)
  const [product, name, note] = products[index]
  return <Scene title={'Krazy ' + name} label="Game selection · touchscreen"
    display={<Compare key={product} product={product} name={name} />}>
    <div className="choices" role="group" aria-label="Attraction">
      {products.map(([id, title],i) => <button key={id} aria-pressed={i === index}
        onClick={() => select(i)}>{title}</button>)}
    </div>
    <p role="status">{note}</p>
    <p>I wanted people to feel the tap immediately. On XL and Arrowz the buttons give
      feedback as soon as a finger goes down. I also changed how long the catalog
      waits for video when the media is slow.</p>
    <Clip name="carousel" label="Watch the Arrowz carousel" still={still}
      description="The featured selection moves from Hit the Jackpot to Training Grounds and then Multi-Strike. The video preview changes with the highlighted game." />
    <Next onClick={() => inspect(performance ? 'timing' : 'throw')}>
      {performance ? 'Read the timing tests' : 'Follow a throw'}
    </Next>
  </Scene>
}

const tests = [
  { label: 'Catalog', title: 'When can I tap again?', units: 'ms',
    note: 'I shortened the fallback wait for video from 250 to 100 ms. I measured from sending the game-step message until the catalog accepted input.',
    method: 'I forced the media readiness check to stay false for 20 taps per product and mode. All taps reached an interactive catalog. P95 is the 95th percentile.',
    rows: [['XL median',283,132], ['XL p95',301,147], ['Arrowz median',281,134], ['Arrowz p95',296,146]] },
  { label: 'Loading', title: 'Why wait in line?', units: 'ms',
    note: 'I loaded independent pieces of the touchscreen in parallel. I timed the first request through the last response, just one part of startup.',
    method: 'I added 30 ms of artificial delay per request and compared median times across five page loads per mode for each product.',
    rows: [['XL median',654,55], ['Arrowz median',693,66]] },
  { label: 'Video', title: 'Leave the video playing', units: 'calls',
    note: 'Repeated game-state messages could request playback again even when the right preview was running. I skipped that work when the selection hadn’t changed.',
    method: 'A separate local fixture sent 20 unchanged broadcasts. I counted play calls during those messages. Runs with one, three and five slides gave the same result.',
    rows: [['XL',20,0], ['Arrowz',20,0]] },
] as const
export function Timing({ inspect }: Pick<Props, 'inspect'>) {
  const [index, select] = useState(0)
  const { title, note, method, rows, units } = tests[index]
  const max = Math.max(...rows.map(row => row[1]))
  return <Scene title={title} label="Local Chromium tests" display={<div className="chart">
    <table><caption>Development results · {units}</caption>
      <thead><tr><th scope="col">Product</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
      <tbody>{rows.map(([label,before,after]) => <tr key={label}>
        <th scope="row">{label}</th>
        {[before,after].map((v,i) => <td key={i}>{v}<i style={{width:100*v/max+'%'}} /></td>)}
      </tr>)}</tbody>
    </table>
  </div>}>
    <div className="choices" role="group" aria-label="Benchmark">
      {tests.map((test,i) => <button key={i} aria-pressed={i === index}
        onClick={() => select(i)}>{test.label}</button>)}
    </div>
    <p role="status">{note}</p>
    <p>{method}</p>
    <p className="annotation">Local browser measurements with simulated game state.
      I ran the touchscreen tests at 1920 × 1080 with touch emulation. Physical touch
      latency and Raspberry Pi performance still need on-device testing.</p>
    <Next onClick={() => inspect('frames')}>Inspect the reels</Next>
  </Scene>
}
