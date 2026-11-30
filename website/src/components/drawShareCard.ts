import type { CardPlant } from './sharePlants'

export const themes = {
  cream: { name: '奶油纸', paper: '#fbf4e4', ink: '#223e32', muted: '#516453', rule: '#c4b99b',
    plate: '#e9e4cc', sun: '#f9ecd0', accent: '#995438' },
  pine: { name: '深松绿', paper: '#1b392e', ink: '#fff2d7', muted: '#d0d3ba', rule: '#60715c',
    plate: '#334f40', sun: '#50664d', accent: '#ecc18e' },
}
export type Theme = keyof typeof themes
const serif = 'Georgia, "Songti SC", SimSun, serif'
const sans = '"Microsoft YaHei", "PingFang SC", sans-serif'

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let current = ''
  for (const char of text) {
    if (current && ctx.measureText(current + char).width > width) {
      lines.push(current.trimEnd())
      current = ''
    }
    current += char
  }
  if (current) lines.push(current.trimEnd())
  return lines
}

export function drawShareCard(canvas: HTMLCanvasElement, image: HTMLImageElement, plant: CardPlant,
  nickname: string, note: string, theme: Theme) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('浏览器无法绘制分享卡，请换一个浏览器打开。')
  const p = themes[theme]
  ctx.fillStyle = p.paper
  ctx.fillRect(0, 0, 1200, 900)
  const text = (value: string, x: number, y: number, font: string, color = p.ink) => {
    ctx.font = font
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }
  const rule = (left: number, right: number, y: number) => {
    ctx.strokeStyle = p.rule
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(left, y)
    ctx.lineTo(right, y)
    ctx.stroke()
  }
  ctx.textAlign = 'left'
  text('DeskPlant', 64, 94, 'bold 48px Georgia, serif')
  ctx.textAlign = 'right'
  text('盆 栽 手 记', 1136, 88, '600 28px ' + sans, p.muted)
  ctx.textAlign = 'left'
  rule(64, 1136, 126)

  // The arch frames the original mature-stage artwork from the Windows app.
  ctx.fillStyle = p.plate
  ctx.beginPath()
  ctx.arc(322, 420, 244, Math.PI, 2 * Math.PI)
  ctx.lineTo(566, 726)
  ctx.lineTo(78, 726)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = p.sun
  ctx.beginPath()
  ctx.arc(342, 397, 153, 0, Math.PI * 2)
  ctx.fill()
  const scale = Math.min(443 / image.naturalWidth, 447 / image.naturalHeight)
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale
  ctx.drawImage(image, 322 - w / 2, 693 - h, w, h)
  ctx.textAlign = 'center'
  ctx.font = 'italic 28px Georgia, serif'
  ctx.fillStyle = p.muted
  ctx.fillText(plant.species.latin, 322, 774, 475)
  ctx.textAlign = 'left'

  const left = 628, width = 506
  text(plant.species.crop ? '果园  /  ' + plant.species.name : '花园  /  ' + plant.species.name,
    left, 242, '600 29px ' + sans, p.accent)
  const title = nickname.trim() || plant.species.name
  ctx.font = 'bold 75px ' + serif
  const oneLineSize = Math.floor(75 * width / Math.max(1, ctx.measureText(title).width))
  let size = oneLineSize >= 52 ? Math.min(75, oneLineSize) : 75
  let titles: string[]
  do {
    ctx.font = 'bold ' + size + 'px ' + serif
    titles = wrap(ctx, title, width)
    if (titles.length <= 2 || size <= 35) break
    size -= 2
  } while (true)
  titles.forEach((line, row) => text(line, left, 352 + row * (size + 9), ctx.font))
  rule(left, left + 72, 475)
  const reflection = note.trim().replace(/\s+/g, ' ')
  ctx.font = '34px ' + sans
  wrap(ctx, reflection, width).forEach((line, i) =>
    text(line, left, 548 + i * 49, '34px ' + sans, p.muted))
  rule(64, 1136, 810)
  text('我的盆栽相册', 64, 861, '26px ' + sans, p.muted)
  ctx.textAlign = 'right'
  text(plant.matured ? '育成于 ' + plant.matured : plant.species.name,
    1136, 861, '26px ' + sans, p.muted)
  ctx.textAlign = 'left'
}
