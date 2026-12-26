export type RoutePlan = { distance: number, battery: number }

export function brief({ distance, battery }: RoutePlan) {
  const required = distance * 2
  const spare = battery - required
  const reachable = spare >= 0
  const result = reachable
    ? 'The courier returns with ' + spare + ' units left.'
    : 'The route needs ' + (-spare) + ' more units for a round trip.'
  const suggestion: RoutePlan = reachable
    ? { distance, battery: required === battery ? battery + 1 : required }
    : { distance: Math.floor(battery / 2), battery }
  return {
    required, result, reachable, suggestion,
    reason: reachable
      ? spare === 0 ? 'Add one unit so the courier can afford a wrong turn.' : 'Try an exact battery budget to test the last hop.'
      : 'Keep the battery limit. Move the drop to roof ' + suggestion.distance + ' so the courier can get back.',
    check: 'At ' + (required - 1) + ' units, reject the route before takeoff. At ' + required + ', allow it and finish with zero.',
  }
}
