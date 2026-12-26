import { createContext } from 'react'

export const VisitTotal = createContext<number | undefined>(undefined)
const marker = 'ray:visited'
let counted = false
let pending: Promise<number> | undefined

async function requestTotal() {
  try {
    counted ||= sessionStorage.getItem(marker) === '1'
  } catch { /* Storage is optional. Keep the flag in memory for this page. */ }

  const response = await fetch('/api/visits', {
    method: counted ? 'GET' : 'POST',
    headers: counted ? {} : { 'X-Neighborhood-Visit': '1' },
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw Error('Visits unavailable')
  const { count } = await response.json()
  if (!Number.isSafeInteger(count) || count < 0) throw Error('Invalid total')
  if (!counted) {
    counted = true
    try { sessionStorage.setItem(marker, '1') } catch { /* Memory fallback above. */ }
  }
  return count as number
}

// Share the in-flight arrival across Strict Mode remounts and tab visibility changes.
export function loadVisits() {
  pending ??= requestTotal().finally(() => { pending = undefined })
  return pending
}
