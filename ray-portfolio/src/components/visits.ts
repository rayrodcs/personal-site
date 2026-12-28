import { createContext } from 'react'

export const VisitTotal = createContext<number | undefined>(undefined)
let firstRead = true
let pending: Promise<number> | undefined

function isArrival() {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  return window.top === window && navigation?.type === 'navigate' &&
    !document.referrer.startsWith(window.location.origin + '/')
}

async function requestTotal() {
  // Never retry a write. A lost response can still mean the server counted it.
  const arrival = firstRead && isArrival()
  firstRead = false
  const response = await fetch('/api/visits', {
    method: arrival ? 'POST' : 'GET',
    headers: arrival ? { 'X-RR-Arrival': '1' } : undefined,
    mode: 'same-origin',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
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
