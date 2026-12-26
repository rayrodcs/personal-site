import { dish } from '../data/neighborhood'
import { residents } from './residents'
import { idleSkyline } from './skyline'

export const layouts = {
  desktop: { width: 836, height: 522 },
  phone: { width: 432, height: 935 },
}
export type Layout = keyof typeof layouts
type Frame = false | [sprite: number, x: number, y: number, opacity: number]
type Track = {
  name: string
  mode: 'moon' | 'sky' | 'train' | 'stars' | 'screen' | 'visit'
  frames: Frame[]
}
type Sheet = {
  sprites: [number, number, number, number][]
  tracks: Track[]
  stars: [number, number][]
}

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function loadScene(layout: Layout) {
  const path = '/neighborhood/' + layout
  const [data, block, atlas, neighbors, cat, skyline, tv] = await Promise.all([
    fetch(path + '.json').then(response => {
      if (!response.ok) throw Error('Scene unavailable')
      return response.json() as Promise<Sheet>
    }),
    loadImage(path + '-block.webp'),
    loadImage(path + '-sprites.webp'),
    loadImage('/neighborhood/neighbors.png').catch(() => undefined),
    layout === 'desktop' ? loadImage('/neighborhood/cat.png').catch(() => undefined) : undefined,
    loadImage('/neighborhood/skyline-idle.png').catch(() => undefined),
    loadImage('/neighborhood/rooftop-tv.png').catch(() => undefined),
  ])
  return { ...data, block, atlas, neighbors, cat, skyline, tv }
}

export const layers = ['Sky', 'Clouds', 'Buildings', 'Lighting', 'Characters'] as const
export type Layer = typeof layers[number]
export type Controls = {
  open: boolean, paused: boolean, light?: string, hidden?: Layer[], inside?: boolean, compact?: boolean
  visits?: number
}

// The cabinet and the digits share one sheet. The two roofs have different slopes.
function television(ctx: CanvasRenderingContext2D, sprite: HTMLImageElement, layout: Layout, visits?: number) {
  const [x, y] = layout === 'desktop' ? [398, 201] : [119, 438]
  ctx.drawImage(sprite, 0, 0, 80, 52, x, y, 80, 52)
  if (visits === undefined) {
    ctx.fillStyle = '#63859e'
    for (let i = 0; i < 3; i++) ctx.fillRect(x + 23 + i * 8, y + 35, 5, 2)
    return
  }
  const digits = String(visits)
  const readout = digits.padStart(6, '0')
  const columns = Math.min(readout.length, 8)
  const step = Math.floor(50 / columns)
  const left = x + 34 - Math.floor(columns * step / 2)
  const height = readout.length > columns ? 6 : 12
  for (let i = 0; i < readout.length; i++) {
    ctx.globalAlpha = i < readout.length - digits.length ? .37 : 1
    ctx.drawImage(sprite, Number(readout[i]) * 8, 52, 7, 12,
      left + (i % columns) * step, y + 30 + Math.floor(i / columns) * height, step - 1, height)
  }
  ctx.globalAlpha = 1
}

function layerFor(track: Track): Layer {
  if (track.mode === 'moon' || track.mode === 'stars') return 'Sky'
  if (track.mode === 'sky') return 'Clouds'
  if (track.mode === 'screen' || track.name === 'Upstairs monitor') return 'Lighting'
  if (track.mode === 'visit' && /^(Poses|Idle|Blink|Contact)/.test(track.name)) return 'Characters'
  return 'Buildings'
}

// Both walks have 21 frames. Mirroring progress on interruption keeps Ray
// at the same ground position while switching to the opposite walk cycle.
export function visitFrame(progress: number, opening: boolean) {
  if (progress === 22) return 121
  return opening ? 99 + progress : 189 - progress
}

export function mountStreet(canvas: HTMLCanvasElement, layout: Layout, controls: Controls,
  onFailure: () => void) {
  const ctx = canvas.getContext('2d', { alpha: false })
  let disposed = false
  let visible = false
  let timer: number | undefined
  let scene: Awaited<ReturnType<typeof loadScene>> | undefined
  let shadowFrames: Frame[] | undefined
  let progress = controls.open ? 22 : 0
  let tick = 0
  let idle = 0
  let rest = 0
  let next = 0
  let previous = ''
  const stage = layout === 'desktop' ? canvas.closest<HTMLElement>('.stage') : null

  function paint() {
    if (!ctx || !scene) return
    const { open, paused, light, hidden = [], compact = false, visits } = controls
    const { atlas } = scene
    const visit = progress ? visitFrame(progress, open) : rest ? 200 - rest : idle
    const signature = [visit, tick, light, paused, compact, visits, ...hidden].join('/')
    if (signature === previous) return
    previous = signature
    ctx.imageSmoothingEnabled = false
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    if (hidden.includes('Buildings')) {
      ctx.fillStyle = '#00051f'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    } else ctx.drawImage(scene.block, 0, 0)
    const frames = {
      moon: 0,
      sky: tick % 100,
      stars: tick % 100,
      train: tick % 600,
      screen: tick % 200,
      visit,
    }
    for (const track of scene.tracks) {
      if (hidden.length && hidden.includes(layerFor(track))) continue
      const frame = track.frames[frames[track.mode]]
      if (!frame) continue
      const [id, x, y, opacity] = frame
      const [sx, sy, w, h] = scene.sprites[id - 1]
      const screen = track.mode === 'screen'
      ctx.globalCompositeOperation = screen ? 'screen' : 'source-over'
      const highlight = screen && light && track.name.startsWith(light + ' | ')
      ctx.globalAlpha = Math.min(1, opacity / 255 + (highlight ? 0.38 : 0))
      if (track.mode === 'stars') {
        // The sparse sky is packed into one row of 3px tiles per frame.
        scene.stars.forEach(([left, top], i) =>
          ctx.drawImage(atlas, sx + i * 3, sy, 3, 3, left, top, 3, 3))
      } else {
        const offset = compact && track.mode === 'moon' ? 34 : 0
        ctx.drawImage(atlas, sx, sy, w, h, x, y + offset, w, h)
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    if (scene.skyline && !hidden.includes('Buildings')) {
      idleSkyline(ctx, layout, scene.block, scene.skyline, tick, !hidden.includes('Lighting'))
    }
    if (scene.tv && !hidden.includes('Buildings')) {
      television(ctx, scene.tv, layout, visits)
    }
    if (scene.neighbors) {
      residents(ctx, scene.neighbors, scene.cat, tick, open || progress > 0,
        !hidden.includes('Sky'), !hidden.includes('Characters'), light === 'Roof', compact)
    }
    if (light === 'Roof') {
      const [x, y] = dish[layout]
      const glow = ctx.createRadialGradient(x,y,2,x,y,32)
      glow.addColorStop(0, '#7ed7ff82')
      glow.addColorStop(1, '#4692f000')
      ctx.fillStyle = glow
      ctx.fillRect(x-32,y-32,64,64)
    }
    // Keep the status on the open side of the walk, clear of the garage links.
    // Use the same native coordinates as Ray's feet, including interrupted walks.
    if (stage && canvas.dataset.frame !== String(visit)) {
      const shadow = progress && shadowFrames?.[visit]
      if (shadow) {
        stage.style.setProperty('--walk-x', (shadow[1] - 6) / canvas.width * 100 + '%')
        stage.style.setProperty('--walk-y', (shadow[2] - 44) / canvas.height * 100 + '%')
        stage.classList.add('walking')
      } else if (stage.classList.contains('walking')) {
        stage.classList.remove('walking')
      }
    }
    canvas.hidden = false
    canvas.dataset.frame = String(visit)
    canvas.dataset.paused = String(paused)
  }

  function update() {
    window.clearTimeout(timer)
    if (disposed || !scene) return
    if (document.hidden || controls.inside) {
      next = 0
      return
    }
    if (!visible) {
      progress = controls.open ? 22 : 0
      rest = 0
      next = 0
      return
    }
    const now = performance.now()
    if (controls.paused) {
      progress = controls.open ? 22 : 0
      rest = next = 0
    } else if (!next || now >= next) {
      if (next) {
        tick++
        if (controls.open) {
          progress = Math.min(22, progress + 1)
        } else if (progress) {
          if (--progress === 0) { rest = 11; idle = 0 }
        } else if (rest) rest--
        else idle = (idle + 1) % 100
      }
      next = (now - next > 80 ? now : next) + 80
    }
    try {
      paint()
    } catch {
      canvas.hidden = true
      scene = undefined
      onFailure()
      return
    }
    if (!controls.paused) timer = window.setTimeout(update, Math.ceil(next - performance.now()))
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.001
    update()
  }, { threshold: 0.001 })
  observer.observe(canvas.parentElement!)
  document.addEventListener('visibilitychange', update)
  if (!ctx) onFailure()
  else loadScene(layout).then(result => {
    if (disposed) return
    scene = result
    shadowFrames = result.tracks.find(track => track.name === 'Contact and cast shadow')?.frames
    update()
  }).catch(() => { if (!disposed) onFailure() })

  return {
    set(value: Controls) {
      if (!value.paused && value.open !== controls.open && scene && visible) {
        if (value.open && !progress) progress = 1
        if (!value.open && progress === 22) progress = 21
        next = performance.now() + 80
      }
      controls = value
      update()
    },
    dispose() {
      disposed = true
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
      observer.disconnect()
    },
  }
}
