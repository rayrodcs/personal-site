import { FiArrowUpRight } from 'react-icons/fi'
import { ProjectLink } from '../components/ProjectLink'
import type { Navigation } from '../components/ProjectLink'
import { projects, projectIds } from '../data/neighborhood'

export function Work({ open }: Pick<Navigation, 'open'>) {
  return (
    <section id="work" tabIndex={-1}>
      <div id="status-cards" />
      <h2>Selected work</h2>
      <div className="index" id="stack">
        {projectIds.map(id => {
          const item = projects[id]
          return (
            <ProjectLink key={id} id={id} origin="index" open={open}>
              <span className="field">{item.field}</span>
              <div><h3>{item.title}</h3><p>{item.intro}</p></div>
              <FiArrowUpRight aria-hidden />
            </ProjectLink>
          )
        })}
      </div>
    </section>
  )
}
