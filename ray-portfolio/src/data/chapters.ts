import type { RoomId, Route } from './neighborhood'

export const chapters = {
  build: 'Builder', rollout: 'Rollout', delivery: 'Install', recovery: 'Recovery',
  throw: 'One throw', axes: 'Axe input', interfaces: 'Touchscreens', frames: 'Reels',
  timing: 'Timing', sketchbook: 'Sketchbook',
}
export type Chapter = keyof typeof chapters
type Tour = { label: string, pages: Chapter[] }
export const tours: Partial<Record<RoomId, Tour>> = {
  'software-distribution': { label: 'Explore the update manager', pages: ['build', 'rollout', 'delivery', 'recovery'] },
  'physical-scoring': { label: 'Follow a throw', pages: ['throw', 'axes', 'interfaces'] },
  'animation-rendering': { label: 'Inspect the reels', pages: ['frames', 'interfaces', 'timing'] },
  'concept-handoff': { label: 'Open the sketchbook', pages: ['sketchbook'] },
}

export function currentChapter(id: Route | undefined, hash = location.hash) {
  if (!id || id === 'neighborhood') return
  const chapter = new URLSearchParams(hash.split('?')[1]).get('chapter')
  return tours[id]?.pages.find(page => page === chapter)
}

export type Inspect = (page: Chapter, control?: string) => void
