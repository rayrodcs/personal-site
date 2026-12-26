import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { VisitTotal } from '../components/visits'
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi'

import { warmRoom } from '../components/camera'
import { Guestbook, Listening } from '../components/Neighborhood'
import { Navbar } from '../components/layout/Navbar'
import { ProjectLink } from '../components/ProjectLink'
import type { Navigation } from '../components/ProjectLink'
import { mountStreet, layouts } from '../components/street'
import type { Layout } from '../components/street'
import { destinations, projects, workshop } from '../data/neighborhood'

import { useMedia } from '../components/useMedia'

function Street({ layout, garage, open, still, inside }: Pick<Navigation, 'open'> & {
  layout: Layout, garage: boolean, still: boolean, inside: boolean
}) {
  const { width, height } = layouts[layout]
  const visits = useContext(VisitTotal)
  const compact = useMedia('(max-width:600px) and (orientation:portrait) and (min-aspect-ratio:1/2)')
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ReturnType<typeof mountStreet> | null>(null)
  const [stillFailed, setStillFailed] = useState(false)
  const [motionFailed, setMotionFailed] = useState(false)
  const [light, setLight] = useState<string>()

  useLayoutEffect(() => {
    player.current = mountStreet(canvas.current!, layout, { paused: true, open: false },
      () => setMotionFailed(true))
    return () => player.current?.dispose()
  }, [layout])

  useLayoutEffect(() => {
    player.current?.set({ paused: still, open: garage, light, inside, compact, visits })
  }, [still, garage, light, inside, compact, visits])

  return (
    <>
      <div className="stage" style={{ aspectRatio: width / height }}>
        {!stillFailed && <img className="poster" src={'/neighborhood/' + layout + '-still.webp'}
          fetchPriority="high" alt="" onError={() => setStillFailed(true)} />}
        <canvas ref={canvas} width={width} height={height} hidden aria-hidden="true" />
        {visits !== undefined && <span className="sr-only">{visits.toLocaleString()} site visits</span>}
        {layout === 'desktop' && <Listening active={!inside} />}
        {!(stillFailed && motionFailed) && destinations.map(item => {
          const { id } = item
          const [x, y, w, h] = item.area[layout]
          const highlight = () => {
            setLight(item.light)
            warmRoom(id === 'neighborhood' ? workshop : id)
          }
          return (
            <div className="destination" key={id}
              style={{ left: x/width*100+'%', top: y/height*100+'%',
                width: w/width*100+'%', height: h/height*100+'%' }}
              onMouseEnter={highlight} onMouseLeave={() => setLight(undefined)}
              onFocus={highlight} onBlur={() => setLight(undefined)}>
              <ProjectLink id={id} origin="street" open={open}>
                <span className="hint">{item.place} · {projects[id].title}</span>
              </ProjectLink>
            </div>
          )
        })}
      </div>
    </>
  )
}

const role = 'Full-stack engineer in New York.'

function Introduction({ skip }: { skip: boolean }) {
  const [count, setCount] = useState(skip ? role.length : 0)
  const complete = skip || count >= role.length
  useEffect(() => {
    if (complete) return
    const timer = window.setInterval(() => setCount(n => n + 1), 35)
    return () => window.clearInterval(timer)
  }, [complete])
  return (
    <div className={complete ? 'intro ready' : 'intro'}>
      <p>
        <span className="sr-only">{role} </span>
        <span aria-hidden="true" className="typed">
          {role.slice(0, skip ? role.length : count)}<i className="cursor" />
          <span style={{visibility:'hidden'}}>{role.slice(skip ? role.length : count)}</span>
        </span><br />
        <span className="reveal">I build cloud services, web apps and software that runs on real hardware.</span>
      </p>
      <a className="action reveal" href="#work">Explore my work <FiArrowRight aria-hidden /></a>
    </div>
  )
}

export function Hero({ garage, open, close, still, inside }: Navigation & {
  garage: boolean, still: boolean, inside: boolean
}) {
  const phone = useMedia('(max-width: 600px) and (orientation: portrait)')
  const layout = phone ? 'phone' : 'desktop'
  const [skip, setSkip] = useState(() => still || Boolean(location.hash))
  useEffect(() => {
    if (!skip && (still || inside || garage)) {
      const timer = window.setTimeout(() => setSkip(true), 0)
      return () => window.clearTimeout(timer)
    }
  }, [skip, still, garage, inside])
  return (
    <section id="home" className={'hero ' + layout} tabIndex={-1} aria-label="Ray Rodriguez">
      <div className="view">
        <Navbar />
        {phone && <Listening active={!inside} />}
        <div className="sky">
          <h1 className={garage ? 'sr-only' : 'name'}>Ray <span>Rodriguez</span></h1>
          <div hidden={garage}><Introduction skip={skip || still || inside || garage} /></div>
          {garage && !inside && (
            <article className="garage-copy">
              <h2 tabIndex={-1} id="story-title">{projects.neighborhood.title}</h2>
              <p>{projects.neighborhood.paragraphs[0]}</p>
              <div className="garage-actions">
                <ProjectLink id={workshop} origin="garage" open={open}>
                  Step inside <FiArrowRight aria-hidden />
                </ProjectLink>
                <button className="action" onClick={close}><FiArrowLeft aria-hidden /> Back to street</button>
              </div>
            </article>
          )}
        </div>
        <Guestbook />
        <Street still={still} inside={inside} key={layout} layout={layout} garage={garage} open={open} />
      </div>
    </section>
  )
}
