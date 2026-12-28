import { drawPuzzle, defaultView } from '@core/draw'
import { applyAlg, getPuzzle, solvedState } from '@core/puzzle'
import { best, effective, formatAverage, formatTime, mean10, rolling10 } from '@core/stats'
import { onPuzzle, puzzleName, type Solve } from '@core/types'
import { formatDate } from './level'

export type ArtTheme = 'amarelo' | 'grafite' | 'azul' | 'claro'
export const ART_THEMES: Record<ArtTheme, { name: string; bg: string; ink: string; soft: string; panel: string; panelInk: string; panelSoft: string; line: string }> = {
  amarelo: { name: 'Amarelo', bg: '#ffd21f', ink: '#15171c', soft: '#4d4006', panel: '#15171c', panelInk: '#ffffff', panelSoft: '#b9bec8', line: '#ffd21f' },
  grafite: { name: 'Grafite', bg: '#15171c', ink: '#ffffff', soft: '#b9bec8', panel: '#262a33', panelInk: '#ffffff', panelSoft: '#b9bec8', line: '#ffd21f' },
  azul: { name: 'Azul', bg: '#1f55c4', ink: '#ffffff', soft: '#d5e0fb', panel: '#0f2a66', panelInk: '#ffffff', panelSoft: '#c0cff3', line: '#ffd21f' },
  claro: { name: 'Claro', bg: '#f4f3ee', ink: '#15171c', soft: '#565b66', panel: '#15171c', panelInk: '#ffffff', panelSoft: '#b9bec8', line: '#ff7d1c' }
}
export const ART_SIZES = { feed: { name: 'Feed 4:5', w: 1080, h: 1350 }, story: { name: 'Story 9:16', w: 1080, h: 1920 } } as const

/** As estatísticas são as do momento da resolução, para a arte continuar verdadeira ao ser refeita depois. */
export function drawArt(canvas: HTMLCanvasElement, o: { solve: Solve; solves: Solve[]; user: string; format: keyof typeof ART_SIZES; theme: ArtTheme; evolution: boolean }): void {
  const { w, h } = ART_SIZES[o.format], c = ART_THEMES[o.theme], story = o.format === 'story'
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')!
  const until = o.solves.slice(0, o.solves.findIndex((s) => s.id === o.solve.id) + 1)
  const times = until.map(effective).filter(Number.isFinite)
  const text = (s: string, x: number, y: number, size: number, weight: number, color: string, align: CanvasTextAlign = 'left', stretch: CanvasFontStretch = 'normal'): number => {
    ctx.font = `${weight} ${size}px "Archivo Variable"`
    ctx.fontStretch = stretch
    ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y)
    return ctx.measureText(s).width
  }
  const M = 72, top = story ? 250 : 72, bottom = h - (story ? 270 : 72)
  ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h)

  // marca
  ctx.fillStyle = '#0d0e11'; ctx.beginPath(); ctx.roundRect(M, top, 58, 58, 11); ctx.fill()
  ;['#ffd21f', '#ffd21f', '#ffd21f', '#ffd21f', '#3b404b', '#ffd21f', '#14a35a', '#d92b3c', '#2263dd'].forEach((k, i) => {
    ctx.fillStyle = k; ctx.beginPath(); ctx.roundRect(M + 5 + (i % 3) * 16.6, top + 5 + Math.floor(i / 3) * 16.6, 14.8, 14.8, 3.4); ctx.fill()
  })
  text('CuboLab', M + 76, top + 42, 38, 800, c.ink, 'left', 'expanded')
  text(formatDate(o.solve.createdAt, false), w - M, top + 41, 32, 600, c.soft, 'right')

  // cubo com o embaralhamento real dessa resolução
  const p = getPuzzle(o.solve.puzzle)
  const panelH = o.evolution && times.length >= 12 ? 400 : 190
  const panelY = bottom - panelH
  const timeText = formatTime(effective(o.solve))
  ctx.font = '850 100px "Archivo Variable"'; ctx.fontStretch = 'expanded'
  const size = Math.min(300, (100 * (w - 2 * M)) / ctx.measureText(timeText).width)
  const timeY = panelY - 172
  const cubeTop = top + 70, cubeH = timeY - size * 0.8 - cubeTop
  const side = Math.min(w, cubeH) * 1.14
  ctx.save(); ctx.translate((w - side) / 2, cubeTop + (cubeH - side) / 2)
  drawPuzzle(ctx, { puzzle: p, state: applyAlg(p, solvedState(p), o.solve.scramble), view: defaultView(p.id), width: side, height: side })
  ctx.restore()

  const isBest = best(until) === effective(o.solve) && times.length > 1
  text(timeText, w / 2, timeY, size, 850, c.ink, 'center', 'expanded')
  text(`${isBest ? `Novo recorde ${onPuzzle(p.id)}` : puzzleName(p.id)} · ${o.user}`, w / 2, timeY + 122, 40, 650, c.soft, 'center')

  ctx.fillStyle = c.panel; ctx.beginPath(); ctx.roundRect(M, panelY, w - 2 * M, panelH, 26); ctx.fill()
  const cells: [string, string][] = [['Recorde', formatTime(best(until))]]
  const m = mean10(until)
  if (m !== null) cells.push(['Média das 10', formatAverage(m)])
  if (times.length >= 20) {
    const first = times.slice(0, 10).reduce((a, b) => a + b) / 10, change = (m! - first) / first
    cells.push(['Desde o início', Math.abs(change) < 0.005 ? 'Estável' : `${change < 0 ? '−' : '+'}${Math.abs(change * 100).toFixed(0)}%`])
  } else cells.push(['Resoluções', String(until.length)])
  const cw = (w - 2 * M - 72) / cells.length
  cells.forEach(([label, value], i) => {
    text(label, M + 40 + i * cw, panelY + 62, 29, 550, c.panelSoft)
    text(value, M + 40 + i * cw, panelY + 132, 60, 780, c.panelInk, 'left', 'semi-expanded')
  })
  if (panelH > 200) {
    const series = rolling10(times).filter((v): v is number => v !== null).slice(-60)
    const x0 = M + 44, x1 = w - M - 44, y0 = panelY + 218, y1 = panelY + panelH - 40
    const lo = Math.min(...series), hi = Math.max(...series), span = hi - lo || 1
    const pt = (v: number, i: number): [number, number] => [x0 + ((x1 - x0) * i) / (series.length - 1), y1 - ((y1 - y0) * (v - lo)) / span]
    text('Evolução da média das 10', M + 40, panelY + 190, 27, 550, c.panelSoft)
    ctx.beginPath(); series.forEach((v, i) => (i ? ctx.lineTo(...pt(v, i)) : ctx.moveTo(...pt(v, i))))
    ctx.strokeStyle = c.line; ctx.lineWidth = 7; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke()
    ctx.beginPath(); ctx.arc(...pt(series.at(-1)!, series.length - 1), 13, 0, 7); ctx.fillStyle = c.line; ctx.fill()
  }
}
