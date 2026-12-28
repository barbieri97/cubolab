// Gera o ícone do app (uma face 3x3, a mesma marca da interface). Uso: npm run icon
import { writeFileSync } from 'node:fs'
import { launch } from '../e2e/helpers.ts'

const { app, page } = await launch()
const draw = (size: number) => page.evaluate((size) => {
  const c = document.createElement('canvas'); c.width = c.height = size
  const x = c.getContext('2d')!, k = size / 1024
  const box = (l: number, t: number, s: number, r: number, color: string): void => { x.fillStyle = color; x.beginPath(); x.roundRect(l * k, t * k, s * k, s * k, r * k); x.fill() }
  box(40, 40, 944, 190, '#0d0e11')
  const colors = ['#ffd21f', '#ffd21f', '#ffd21f', '#ffd21f', '#3b404b', '#ffd21f', '#14a35a', '#d92b3c', '#2263dd']
  colors.forEach((color, i) => box(118 + (i % 3) * 272, 118 + Math.floor(i / 3) * 272, 244, 56, color))
  return c.toDataURL('image/png').split(',')[1]
}, size)
writeFileSync('build/icon.png', Buffer.from(await draw(1024), 'base64'))
writeFileSync('src/renderer/public/icon.png', Buffer.from(await draw(256), 'base64'))
await app.close()
