import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiPlus } from 'react-icons/fi'
import { ProjectLink, type Navigation } from '../components/ProjectLink'
import { Office, Arcade, Roof, Workshop } from '../components/StoryExamples'
import { projects, rooms, workshop, type RoomId } from '../data/neighborhood'
import { chapters, tours, type Chapter, type Inspect } from '../data/chapters'

const Exhibit = lazy(() => import('../exhibits/Exhibit').catch(() => ({
  default: () => <p role="alert">The demonstration couldn’t load. The full story is still available in the room.
    {' '}<button className="action" onClick={() => location.reload()}>Try again</button></p>,
})))

const locations = { office: 'Upstairs office', roof: 'Rooftop', arcade: 'Arcade', workshop: 'RR workshop' }
const station = { office: Office, arcade: Arcade, roof: Roof, workshop: Workshop }
const links = {
  'customer-accounts': ['software-distribution', 'Desk monitors'],
  'software-distribution': ['customer-accounts', 'Laptop'],
  'physical-scoring': ['animation-rendering', 'Cabinet'],
  'animation-rendering': ['physical-scoring', 'Projector'],
  [workshop]: ['concept-handoff', 'Sketchbook'],
  'concept-handoff': [workshop, 'Monitor'],
} as const

function StoryEnd({ id }: { id: RoomId }) {
  if (id === 'software-distribution') return <>
    <p>If a lane drops offline before installing, the others can finish.
      I kept incremental USB updates for venues with unreliable internet.</p>
    <details>
      <summary>How a lane chooses and checks an update <FiPlus aria-hidden /></summary>
      <p>My manager approves and publishes the release. Each lane uses a signed
        manifest to find compatible paths to the new version. The updater compares
        total download sizes, breaking ties in favor of fewer installs. A full
        install is still an option.</p>
      <p>The updater checks each package against its expected digest before installation.
        After a restart, the lane checks its running version again and reports the result.
        For some installation failures, it can roll back to the previous version.</p>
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
    <details>
      <summary>What I built across four attractions <FiPlus aria-hidden /></summary>
      <p>I work on Krazy Darts Standard, Krazy Darts XL, Krazy Arrowz and Krazy Axes.
        XL and Arrowz share a codebase. A port can mean reworking the controls,
        target geometry and the way a throw ends.</p>
      <p><strong>Royal Twenty-one.</strong> I built the Standard controller and its three
        displays, then adapted the game for XL and Arrowz. I still need to verify the
        Axes port on physical hardware.</p>
      <p><strong>Naval Battle.</strong> I built the core game, adapted it across products
        and corrected a scoring issue that affected fairness. A teammate developed
        the variant for brighter venues.</p>
      <p><strong>Hit the Jackpot.</strong> I worked on the reels, payouts and product adaptations.
        The cabinet shows how I fit the animations into less space.</p>
      <p><strong>Drop It.</strong> I adapted the existing Standard game for XL and Arrowz,
        including the physics that determine where a piece lands.</p>
      <p><strong>Training Grounds.</strong> My teammate worked on the earlier XL version.
        My work on this format was in Standard and Axes.</p>
    </details>
  </>
  if (id === 'animation-rendering') return <details>
    <summary>How I kept the displays responsive <FiPlus aria-hidden /></summary>
    <p>I made the loader keep active animations in memory and evict the least recently
      used inactive sheets first. Games without a trimmed sheet can still use the original.</p>
    <p>Repeated idle messages could restart video playback. I stopped requesting playback
      when the right clip was already playing and kept the outgoing frame visible until
      the next clip was ready to draw.</p>
  </details>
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

export function Room({ id, open, close, still, entering, inspect, chapter }: Navigation & {
  id: RoomId, still: boolean, entering: boolean, inspect: Inspect, chapter?: Chapter
}) {
  const place = rooms[id]
  const story = projects[id === workshop ? 'neighborhood' : id]
  const Device = station[place]
  const related = id === 'satellite-lab' ? undefined : links[id]
  const tour = tours[id]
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
    <section className={'room ' + place + (chapter ? ' inspecting' : arriving && entering ? ' arriving' : '')}>
      <nav aria-label="Location">
        <button className="action" onClick={close}><FiArrowLeft aria-hidden /> Back</button>
        <span>{locations[place]}</span>
        <a href="#work">Work <FiArrowUpRight aria-hidden /></a>
      </nav>
      {chapter && tour && <div className={'inspection ' + (entering ? 'zoom-in' : '')}>
        <header>
          <h1 id="story-title" tabIndex={-1}>{story.title}</h1>
          {tour.pages.length > 1 && <div className="choices" role="group" aria-label="Demonstration chapters">
            {tour.pages.map(page => <button key={page} aria-pressed={chapter === page}
              onClick={() => inspect(page)}>{chapters[page]}</button>)}
          </div>}
        </header>
        <Suspense fallback={<p role="status">Opening {chapters[chapter]}…</p>}>
          <Exhibit key={chapter} chapter={chapter} id={id} inspect={inspect} still={still} />
        </Suspense>
      </div>}
      <article hidden={!!chapter}>
        <header className="story-opening">
          <h1 id={chapter ? undefined : 'story-title'} tabIndex={-1}>{story.title}</h1>
          <p>{story.intro}</p>
          {tour && <button className="action" id="inspect" onClick={() => inspect(tour.pages[0])}>
            {tour.label} <FiArrowRight aria-hidden />
          </button>}
        </header>
        <div ref={installation} className={'installation' + (away ? ' away' : '') + (failed ? ' unavailable' : '')}>
          <Device id={id} still={still || !!chapter} away={away || !!chapter} onError={() => setFailed(true)}
            open={open} inspect={tour ? () => inspect(tour.pages[0], 'prop-inspect') : undefined} />
        </div>
        <div className="story">
          {story.paragraphs.map(text => <p key={text}>{text}</p>)}
          <StoryEnd id={id} />
          {related && <aside>
            <ProjectLink id={related[0]} origin="related" open={open}>
              <span className="field">{locations[place]} · {related[1]}</span>
              <strong>{projects[related[0] === workshop ? 'neighborhood' : related[0]].title} <FiArrowRight aria-hidden /></strong>
            </ProjectLink>
          </aside>}
          <a className="action" href="#home"><FiArrowLeft aria-hidden /> Back to the street</a>
        </div>
      </article>
    </section>
  )
}
