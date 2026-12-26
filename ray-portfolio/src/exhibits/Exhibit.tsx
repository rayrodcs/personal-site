import type { Chapter, Inspect } from '../data/chapters'
import type { RoomId } from '../data/neighborhood'
import { Release } from './Release'
import { Throw, Axes } from './Throw'
import { Frames, Interfaces, Timing } from './Rendering'
import { Sketchbook } from './Sketchbook'
import './exhibits.css'

type Props = { chapter: Chapter, id: RoomId, inspect: Inspect, still: boolean }

export default function Exhibit({ chapter, id, inspect, still }: Props) {
  switch (chapter) {
    case 'throw': return <Throw inspect={inspect} still={still} />
    case 'axes': return <Axes inspect={inspect} />
    case 'frames': return <Frames inspect={inspect} still={still} />
    case 'interfaces': return <Interfaces performance={id === 'animation-rendering'} inspect={inspect} still={still} />
    case 'timing': return <Timing inspect={inspect} />
    case 'sketchbook': return <Sketchbook />
    default: return <Release chapter={chapter} inspect={inspect} />
  }
}
