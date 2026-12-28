export type RoutePlan = { distance: number, battery: number }

export function brief({ distance, battery }: RoutePlan) {
  const required = distance * 2
  const spare = battery - required
  const reachable = spare >= 0
  const units = (n: number) => n + (n === 1 ? ' unit' : ' units')
  const result = reachable
    ? 'The courier returns with ' + units(spare) + ' left.'
    : 'The courier is ' + units(-spare) + ' short of a round trip.'
  const suggestion: RoutePlan = reachable
    ? { distance, battery: required === battery ? battery + 1 : required }
    : { distance: Math.floor(battery / 2), battery }
  return {
    required, result, reachable, suggestion,
    reason: reachable
      ? spare === 0 ? 'Try adding one extra unit of charge.' : 'Try giving the courier just enough charge to get home.'
      : 'Move the delivery to roof ' + suggestion.distance + ' so the courier can get back on the same charge.',
    check: 'With ' + units(required - 1) + ', reject the route before takeoff. With ' + units(required) + ', the courier should get home with zero charge left.',
  }
}
