import { useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiPlus } from 'react-icons/fi'
import { ProjectLink, type Navigation } from '../components/ProjectLink'
import { Office, Arcade, Roof, Workshop } from '../components/StoryExamples'
import { projects, rooms, workshop, type RoomId } from '../data/neighborhood'

const locations = { office: 'Upstairs office', roof: 'Rooftop', arcade: 'Arcade', workshop: 'RR workshop' }
const station = { office: Office, arcade: Arcade, roof: Roof, workshop: Workshop }
const links = {
  'customer-accounts': ['software-distribution', 'Desk monitors'],
  'software-distribution': ['customer-accounts', 'Laptop'],
  'physical-scoring': ['animation-rendering', 'Cabinet'],
  'animation-rendering': ['physical-scoring', 'Projector'],
} as const

function StoryEnd({ id }: { id: RoomId }) {
  if (id === 'software-distribution') return <>
    <p>If one lane loses its connection, it can keep running its previous version
      while the others finish. I designed the operator screen to show which lane
      needs attention, what went wrong and what to try next. I kept incremental
      USB updates for venues with unreliable internet.</p>
    <details>
      <summary>How a lane chooses and checks an update <FiPlus aria-hidden /></summary>
      <p>My manager approves and publishes the release. Each lane uses a signed
        manifest to find compatible paths to the new version. The updater compares
        total download sizes, breaking ties in favor of fewer installs. A full
        install is still an option.</p>
      <p>It checks the integrity of each package before installing it. After a
        restart, the lane checks its running version again and reports the result.
        For some failures, it can roll back to the previous version.</p>
    </details>
  </>
  if (id === 'physical-scoring') return <>
    <h2>A Saturday call about calibration</h2>
    <p>A customer called because they couldn’t calibrate a touchscreen. It
      worked every time I tried it on our machines. Then we compared where we
      started. I was already in a game. They were on the idle screen.</p>
    <p>Calibration needed a canvas to draw its targets, and we only created one
      when a game started. I made it available from the idle screen for that customer.
      On Monday I shipped the change more broadly and made it easier to exit
      calibration, too.</p>
  </>
  if (id === workshop) return <>
    <p>I wanted the block to feel like a place you could come back to. The
      foot of each sprite stays anchored as Ray changes direction. The contact
      shadow follows the same point, even as the character gets smaller on
      the way to the garage.</p>
    <p>I export the moving pieces as a sprite atlas. Every 80 milliseconds,
      the canvas draws the frame each layer needs. That lets the train pass
      on a much longer schedule than a blink.</p>
    <p>The windows and doors have real links positioned over the artwork.
      I use separate coordinates for the phone composition so the links line
      up even though I moved the buildings. The Work index gets the same
      stories without needing the canvas at all.</p>
  </>
  return null
}

export function Room({ id, open, close, still, entering }: Navigation & {
  id: RoomId, still: boolean, entering: boolean
}) {
  const place = rooms[id]
  const story = projects[id === workshop ? 'neighborhood' : id]
  const Device = station[place]
  const related = id === workshop || id === 'satellite-lab' ? undefined : links[id]
  const [failed, setFailed] = useState(false)
  const [arriving, setArriving] = useState(entering)
  const installation = useRef<HTMLDivElement>(null)
  const [away, setAway] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting))
    observer.observe(installation.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!arriving) return
    const timeout = window.setTimeout(() => setArriving(false), 900)
    return () => window.clearTimeout(timeout)
  }, [arriving])

  return (
    <section className={'room ' + place + (arriving && entering ? ' arriving' : '')}>
      <nav aria-label="Location">
        <button className="action" onClick={close}><FiArrowLeft aria-hidden /> Back</button>
        <span>{locations[place]}</span>
        <a href="#work">Work <FiArrowUpRight aria-hidden /></a>
      </nav>
      <article>
        <h1 id="story-title" tabIndex={-1}>{story.title}</h1>
        <div ref={installation} className={'installation' + (away ? ' away' : '') + (failed ? ' unavailable' : '')}>
          <Device id={id} still={still} away={away} onError={() => setFailed(true)} open={open} />
        </div>
        <div className="story">
          {story.paragraphs.map(text => <p key={text}>{text}</p>)}
          <StoryEnd id={id} />
          {related && <aside>
            <ProjectLink id={related[0]} origin="related" open={open}>
              <span className="field">{locations[place]} · {related[1]}</span>
              <strong>{projects[related[0]].title} <FiArrowRight aria-hidden /></strong>
            </ProjectLink>
          </aside>}
          <a className="action" href="#home"><FiArrowLeft aria-hidden /> Back to the street</a>
        </div>
      </article>
    </section>
  )
}
