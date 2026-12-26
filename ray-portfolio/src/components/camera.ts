import { dish, rooms } from '../data/neighborhood'
import type { RoomId } from '../data/neighborhood'

const threshold = {
  office: [642, 259, 318, 519],
  arcade: [566, 399, 245, 681],
  roof: [...dish.desktop, ...dish.phone],
  workshop: [465, 355, 159, 635],
}

export function roomImage(id: RoomId, portrait: boolean) {
  return '/rooms/' + rooms[id] + (portrait ? '-phone' : '') + '.webp'
}

export function warmRoom(id: RoomId) {
  const image = new Image()
  image.src = roomImage(id, matchMedia('(max-width: 850px)').matches)
  image.decode().catch(() => {})
}

// Take a native-pixel snapshot before the page changes scroll position. Keep
// the animation independent of React, with no delayed navigation callback.
export function captureStreet(id: RoomId) {
  const stage = document.querySelector<HTMLElement>('.stage')
  const source = stage?.querySelector('canvas')
  if (!stage || !source || source.hidden) return
  const rect = stage.getBoundingClientRect()
  if (!rect.width || rect.bottom <= 0) return
  const room = rooms[id]
  const [dx, dy, px, py] = threshold[room]
  const x = rect.left + rect.width * (source.width === 432 ? px : dx) / source.width
  const y = rect.top + rect.height * (source.width === 432 ? py : dy) / source.height
  if (y < 0 || y > innerHeight) return

  const lens = document.createElement('div')
  lens.setAttribute('aria-hidden', 'true')
  lens.className = 'lens ' + room
  const copy = document.createElement('canvas')
  copy.width = source.width
  copy.height = source.height
  copy.getContext('2d')?.drawImage(source, 0, 0)
  copy.style.cssText = 'left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px'
  const frame = document.createElement('div')
  frame.className = 'threshold'
  const pane = document.createElement('div')
  pane.className = 'pane'
  // The narrow arcade entrance reveals only light until the full room is visible.
  if (room !== 'arcade') pane.style.backgroundImage = 'url(' + roomImage(id, innerWidth <= 850) + ')'
  frame.append(pane)
  lens.append(copy, frame)
  lens.style.setProperty('--x', x + 'px')
  lens.style.setProperty('--y', y + 'px')
  const center = (fraction: number) => 'translate(' + (innerWidth/2-x)*fraction + 'px,' + (innerHeight/2-y)*fraction + 'px)'
  const zoom = (scale: number, fraction: number) => center(fraction) + ' scale(' + scale + ')'
  const width = { office: 102, arcade: 34, roof: 100, workshop: 78 }[room] * rect.width / source.width
  const height = { office: 67, arcade: 78, roof: 78, workshop: 64 }[room] * rect.width / source.width
  frame.style.width = width * 6 + 'px'
  frame.style.height = height * 6 + 'px'
  return (reverse: boolean) => {
    const duration = reverse ? 540 : 880
    const timing: KeyframeAnimationOptions = { duration, fill: 'both', direction: reverse ? 'reverse' : 'normal' }
    document.body.append(lens)
    const camera = lens.animate([
      { opacity: 1, offset: 0 }, { opacity: 1, offset: .58 },
      { opacity: 0, offset: .87 }, { opacity: 0, offset: 1 },
    ], timing)
    copy.style.transformOrigin = (x - rect.left) + 'px ' + (y - rect.top) + 'px'
    const arcade = room === 'arcade'
    copy.animate([
      { transform: zoom(1, 0), offset: 0 },
      { transform: zoom(1.04, .04), offset: .13 },
      { transform: zoom(1.65, .48), offset: .36 },
      { transform: zoom(2.4, .87), offset: .48 },
      { transform: zoom(arcade ? 6 : 3.5, 1), offset: .6 },
      { transform: zoom(arcade ? 9 : 3.5, 1), offset: .77 },
      { transform: zoom(arcade ? 9 : 3.5, 1), offset: 1 },
    ], timing)

    // Keep the threshold centered on its actual street coordinates as the
    // facade approaches. The frame passes the camera faster than the room.
    const fit = Math.max(innerWidth / width, innerHeight / height)
    const portal = (scale: number, progress: number) =>
      center(progress) + ' scale(' + scale / 6 + ')'
    frame.animate([
      { opacity: 0, transform: portal(1,0), offset: 0 },
      { opacity: 0, transform: portal(1.65,.48), offset: .36 },
      { opacity: 1, transform: portal(2.4,.87), offset: .48 },
      { opacity: 1, transform: portal(fit * .57,1), offset: .58 },
      { opacity: 1, transform: portal(fit * 1.45,1), offset: .71 },
      { opacity: 1, transform: portal(fit * 1.7,1), offset: 1 },
    ], timing)
    // Compensate for the changing aperture. The camera peers past its edges.
    if (!arcade) pane.animate([
      { transform: 'scale(2.5)', offset: 0 },
      { transform: 'scale(2.5)', offset: .36 },
      { transform: 'scale(1.3)', offset: .58 },
      { transform: 'scale(1)', offset: .76 },
    ], timing)

    const timeout = window.setTimeout(() => lens.remove(), duration + 50)
    camera.onfinish = () => {
      window.clearTimeout(timeout)
      lens.remove()
    }
  }
}

export function stopCamera() {
  document.querySelectorAll('.lens').forEach(lens => lens.remove())
}
