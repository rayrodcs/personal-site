// All positions are in the original Aseprite compositions, including the stoop
// and curb shadows. The poses hold until the next independent gesture.
export function residents(ctx: CanvasRenderingContext2D, sheet: HTMLImageElement,
  cat: HTMLImageElement | undefined, tick: number, quiet: boolean, showSky: boolean,
  showPeople: boolean, dish: boolean, compact: boolean) {
  const phone = ctx.canvas.width === 432
  const draw = (row: number, pose: number, x: number, y: number) =>
    ctx.drawImage(sheet, 32 * pose, 52 * row, 32, 52, x, y, 32, 52)

  if (showSky) {
    const x = (compact ? 267 : phone ? 244 : 584) + Math.round(Math.sin(tick * Math.PI / 340) * (phone ? 17 : 31))
    const y = (compact ? 183 : phone ? 94 : 103) + Math.round(3 * Math.sin(tick * Math.PI / 49))
    const glint = tick % 313
    ctx.globalAlpha = dish ? 1 : .84
    draw(2, glint >= 78 && glint < 81 ? 1 : 0, x - 16, y - 23)
    ctx.globalAlpha = 1
  }
  if (!showPeople) return
  const a = quiet ? 0 : tick % 291
  const b = quiet ? 0 : tick % 367
  const reader = a >= 95 && a < 104 ? (a < 99 ? 1 : 2) : a >= 233 && a < 253 ? 3 : 0
  const listener = b >= 167 && b < 188 ? (b < 171 || b > 183 ? 2 : 3)
    : b > 56 && b < 84 && b % 10 < 4 ? 1 : 0
  const [rx, ry, hx, hy] = phone ? [44, 638, 409, 711] : [273, 363, 773, 449]
  ctx.fillStyle = '#000319a8'
  for (const [x, y] of [[rx, ry], [hx, hy]]) {
    ctx.beginPath()
    ctx.ellipse(x, y, 14, 3, 0, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.globalAlpha = .86
  draw(0, reader, rx - 16, ry - 49)
  ctx.globalAlpha = .94
  draw(1, listener, hx - 16, hy - 50)
  ctx.globalAlpha = 1
  if (cat && !phone) {
    const train = tick % 600
    const glance = !quiet && train > 22 && train < 53
    const tail = quiet ? 0 : tick % 172
    const flick = tail >= 86 && tail <= 100 ? Math.round(Math.sin((tail - 86) * Math.PI / 14) * 3) : 0
    ctx.drawImage(cat, 0, 0, 9, 26, 47, 373 - flick, 9, 26 + flick)
    ctx.drawImage(cat, 9, 0, 9, 26, 56, 373, 9, 26)
    ctx.drawImage(cat, 18, 0, 14, 13, 65, 373 - Number(glance), 14, 13)
    ctx.drawImage(cat, 18, 13, 14, 13, 65, 386 - Number(glance), 14, 13 + Number(glance))
  }
  if (!quiet && tick % 488 > 441) {
    const x = (phone ? 54 : 278) + Math.floor((tick % 488 - 441) / 6)
    ctx.fillStyle = '#090e2f94'
    ctx.fillRect(x, phone ? 583 : 296, 3, 6)
  }
}
