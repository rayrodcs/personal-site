import type { ReactNode } from 'react'
import { projectUrl } from '../data/neighborhood'
import type { Route } from '../data/neighborhood'

export type Navigation = {
  open: (id: Route, control: string) => void
  close: () => void
}

export function ProjectLink({ id, origin, open, children }: {
  id: Route, origin: string, open: Navigation['open'], children: ReactNode
}) {
  const control = origin + '-' + id
  return (
    <a id={control} href={projectUrl(id)} onClick={event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      open(id, control)
    }}>{children}</a>
  )
}
