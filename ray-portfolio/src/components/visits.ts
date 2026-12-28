import { createContext } from 'react'

export const VisitTotal = createContext<number | undefined>(undefined)
let pending: Promise<number> | undefined

async function requestTotal() {
  const response = await fetch('/api/visits', {
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw Error('Visits unavailable')
  const { count } = await response.json()
  if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid total')
  return count as number
}

// Share the current read across Strict Mode remounts and tab visibility changes.
export function loadVisits() {
  pending ??= requestTotal().finally(() => { pending = undefined })
  return pending
}
