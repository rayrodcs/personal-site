import type { Layout } from './street'

// Trace the painted body in local pixels, cutting up into each wheel arch.
// The lamps and pipes use street coordinates, from nearest to farthest.
const car = {
  desktop: {
    origin: [120, 400],
    body: new Path2D(`M30 71 L31 51 L34 45 Q36 40 42 39 L55 37 L57 34 H66
      Q77 20 87 19 Q111 15 141 18 Q151 19 171 32 L203 29 Q208 29 205 38
      H197 V43 Q212 44 214 59 L216 64 L214 84 L205 88 L198 91 L158 97
      L156 99 H119 Q117 61 101 62 Q90 62 91 92 L50 78
      Q49 48 39 48 Q34 48 34 61 V74 Z`),
    lamps: [[257, 460], [272, 459], [315, 455], [325, 453]],
    pipes: [[269, 493], [320, 484]],
  },
  phone: {
    origin: [0, 700],
    body: new Path2D(`M3 79 V56 L6 46 Q9 41 20 39 L22 36 L32 35
      Q45 18 55 20 Q90 14 107 18 Q121 19 138 32 L178 29 Q183 29 182 38
      H171 V43 Q187 45 190 57 L193 65 L192 88 L185 92 L173 95 L132 101
      L129 105 H89 Q86 65 71 66 Q60 66 60 98 L20 83
      Q20 50 11 50 Q5 50 6 65 V80 Z`),
    lamps: [[107, 764], [123, 763], [171, 757], [182, 755]],
    pipes: [[121, 798], [179, 788]],
  },
} as const

// Each row of the atlas holds 13 cels. Each exhaust bank has two rows,
// followed by a shared pair of light masks in the last row.
const width = 56
const height = 48
const columns = 13
const frames = columns * 2
const stagger = 3
const starts = [42, 127, 198, 312]

export function idleSkyline(ctx: CanvasRenderingContext2D, layout: Layout,
  block: HTMLImageElement, sheet: HTMLImageElement, tick: number, lighting: boolean) {
  const { origin: [left, top], body, lamps, pipes } = car[layout]
  const time = tick % 397
  const burst = starts.findIndex(start => time >= start && time < start + frames + stagger)

  ctx.save()
  // Blend a one-pixel downstroke at the street's 80 ms cadence. The body
  // travels at most 0.3 native pixels, with a slight variation in idle speed.
  if (tick) {
    const phase = tick * 2.1 + .35 * Math.sin(tick * .23)
    ctx.save()
    ctx.translate(left, top)
    ctx.clip(body)
    ctx.globalAlpha = (.13 + .02 * Math.sin(tick * .17)) * (1 - Math.cos(phase))
    ctx.drawImage(block, -left, 1 - top)
    ctx.restore()
  }

  if (lighting) {
    // A slight change in the running lights catches the textured asphalt.
    const idle = Math.sin(tick * .31) * .06 + Math.sin(tick * .73) * .035
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = .43 + idle
    for (const [x, y] of lamps) {
      ctx.drawImage(sheet, 0, height * 4, width, height, x - 28, y - 24, width, height)
    }
    ctx.globalAlpha = .5 + idle
    for (const [x, y] of pipes) {
      ctx.drawImage(sheet, width, height * 4, width, height, x - 23, y - 11, width, height)
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  if (burst !== -1) {
    // Alternate which bank fires first. Vapor leaves the bumper before rising.
    for (const [bank, [x, y]] of pipes.entries()) {
      const frame = time - starts[burst] - (bank === burst % 2 ? 0 : stagger)
      if (frame < 0 || frame >= frames) continue
      const u = (frame % columns) * width
      const v = (bank * 2 + Math.floor(frame / columns)) * height
      ctx.globalAlpha = burst === 1 ? .72 : 1
      ctx.drawImage(sheet, u, v, width, height, x - 8, y - 32, width, height)
    }
  }
  ctx.restore()
}
