import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FaPause, FaPlay } from 'react-icons/fa6'
import { Hero } from './sections/Hero'
import { useMedia } from './components/useMedia'
import { Work } from './sections/Work'
import { Contact } from './sections/Contact'
import { About } from './sections/About'
import { Room } from './sections/Room'
import { captureStreet, stopCamera, warmRoom } from './components/camera'
import { currentProject, projectUrl, workshop } from './data/neighborhood'
import type { Route, RoomId } from './data/neighborhood'
import { currentChapter, type Chapter } from './data/chapters'

type Origin = { control: string, scroll: number, hash: string }
type Visit = {
  id?: Route, origin?: Origin, restore?: Origin, leaving?: RoomId, animate?: boolean
  chapter?: Chapter, opener?: Origin
}

function App() {
  const [visit, setVisit] = useState<Visit>(() => {
    const id = currentProject()
    return { id, chapter: currentChapter(id), origin: history.state?.origin, opener: history.state?.opener }
  })
  const { id, origin, restore, leaving, animate, chapter, opener } = visit
  const room = id === 'neighborhood' ? undefined : id
  const garage = id === 'neighborhood' || id === workshop
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const [paused, setPaused] = useState<boolean>()
  const still = paused ?? reduced
  const [hidden, setHidden] = useState(document.hidden)
  const motion = !still && !reduced && !hidden
  const previousMotion = useRef(motion)

  function open(next: Route, control: string) {
    if (next === id) {
      window.scrollTo(0, 0)
      document.getElementById('story-title')?.focus({ preventScroll: true })
      return
    }
    const from = { control, scroll: window.scrollY, hash: location.hash }
    stopCamera()
    const enter = motion && !room && next !== 'neighborhood' && !control.startsWith('index-')
    if (enter) captureStreet(next)?.(false)
    history.pushState({ origin: from }, '', projectUrl(next))
    setVisit({ id: next, origin: from, animate: !!enter })
  }

  function inspect(page: Chapter, control = 'inspect') {
    if (!room || page === chapter) return
    const start = chapter ? opener : { control, scroll: window.scrollY, hash: location.hash }
    const url = projectUrl(room) + '?chapter=' + page
    // Back closes the whole inspection, even after paging through several scenes.
    if (chapter) history.replaceState({ origin, opener: start }, '', url)
    else history.pushState({ origin, opener: start }, '', url)
    setVisit({ id, origin, chapter: page, opener: start, animate: motion && !chapter })
  }

  function close() {
    if (room && chapter) {
      if (opener) history.back()
      else {
        history.replaceState({ origin }, '', projectUrl(room))
        setVisit({ id, origin })
      }
      return
    }
    if (origin) history.back()
    else {
      const hash = garage ? '#home' : '#work'
      history.replaceState(null, '', hash)
      setVisit({})
    }
  }

  useLayoutEffect(() => {
    if (restore) {
      window.scrollTo(0, restore.scroll)
      document.getElementById(restore.control)?.focus({ preventScroll: true })
    } else if (id) {
      window.scrollTo(0, 0)
      document.getElementById('story-title')?.focus({ preventScroll: true })
    } else if (location.hash) {
      const anchor = document.getElementById(location.hash.slice(1))
      anchor?.focus({ preventScroll: true })
      anchor?.scrollIntoView()
    } else window.scrollTo(0, 0)
    if (leaving && !room && !restore?.control.startsWith('index-')) captureStreet(leaving)?.(true)
  }, [visit, restore, leaving, room, id])

  useEffect(() => {
    const auto = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const visibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', visibility)
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('away', !entry.isIntersecting)
    })
    document.querySelectorAll('.hero, #contact').forEach(el => visible.observe(el))
    const timer = window.setTimeout(() => {
      if (!currentProject() && !(navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData) warmRoom('software-distribution')
    }, 3000)
    return () => {
      visible.disconnect()
      history.scrollRestoration = auto
      document.removeEventListener('visibilitychange', visibility)
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!motion && previousMotion.current) stopCamera()
    previousMotion.current = motion
    function navigate() {
      const next = currentProject()
      const back = [opener, origin].find(item => item?.hash === location.hash)
      const from = history.state?.origin
      stopCamera()
      const enter = motion && !room && next && next !== 'neighborhood' && !from?.control.startsWith('index-')
      if (enter && next) captureStreet(next)?.(false)
      setVisit({ id: next, origin: from, restore: back, leaving: motion ? room : undefined, animate: !!enter,
        chapter: currentChapter(next), opener: history.state?.opener })
    }
    function keydown(event: KeyboardEvent) {
      if (id && event.key === 'Escape' && !document.querySelector('dialog[open]')) close()
    }
    window.addEventListener('popstate', navigate)
    document.addEventListener('keydown', keydown)
    return () => {
      window.removeEventListener('popstate', navigate)
      document.removeEventListener('keydown', keydown)
    }
  })

  const label = (still ? 'Play' : 'Pause') + (room ? ' scene animation' : ' street animation')
  return (
    <main className={still || hidden ? 'still' : ''}>
      <div hidden={!!room}>
        <Hero garage={garage} still={still} inside={!!room} open={open} close={close} />
        <div className="content">
          <Work open={open} />
          <About />
          <Contact />
        </div>
      </div>
      {room && <Room key={room} id={room} open={open} close={close} still={still || hidden}
        chapter={chapter} inspect={inspect} entering={!!animate && motion} />}
      <button type="button" className="pause" onClick={() => setPaused(!still)} aria-label={label} title={label}>
        {still ? <FaPlay /> : <FaPause />}
      </button>
    </main>
  )
}

export default App
