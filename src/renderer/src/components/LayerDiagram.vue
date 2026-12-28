<script setup lang="ts">
import { computed } from 'vue'
import { stickerColor } from '@core/draw'
import { applyAlg, colorsOf, getPuzzle, solvedState, type State } from '@core/puzzle'
import type { PuzzleId } from '@core/types'

/** Última camada vista de cima, com tarjas para as cores laterais e setas de permutação. */
const props = defineProps<{ puzzle: PuzzleId; state: State; mode: 'oll' | 'pll' }>()
const data = computed(() => {
  const p = getPuzzle(props.puzzle), n = p.size, c = colorsOf(p, props.state), home = applyAlg(p, solvedState(p), 'z2')
  const cell = 90 / n
  const xy = (g: number[]): [number, number] => [15 + g[0] * cell, 15 + g[2] * cell]
  const color = (k: string): string => (props.mode === 'oll' && k !== 'D' ? '#4a505c' : stickerColor(p, k))
  const rects: { x: number; y: number; w: number; h: number; fill: string }[] = [], arrows: { x1: number; y1: number; x2: number; y2: number; both: boolean }[] = []
  p.facelets.forEach((f, i) => {
    const g = p.pieces[f.piece].grid
    if (g[1] !== n - 1) return
    const [x, y] = xy(g), gap = 1.6
    if (f.face === 'U') {
      rects.push({ x: x + gap, y: y + gap, w: cell - 2 * gap, h: cell - 2 * gap, fill: color(c[i]) })
      if (props.mode === 'pll') {
        const to = home.indexOf(props.state[i])
        if (to !== i) {
          const [tx, ty] = xy(p.pieces[p.facelets[to].piece].grid), h = cell / 2
          const both = home[i] === props.state[to]
          if (both && to < i) return
          const a = [x + h, y + h], b = [tx + h, ty + h], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 5 / len
          arrows.push({ x1: a[0] + (b[0] - a[0]) * k, y1: a[1] + (b[1] - a[1]) * k, x2: b[0] - (b[0] - a[0]) * k * 1.3, y2: b[1] - (b[1] - a[1]) * k * 1.3, both })
        }
      }
    } else if (f.face !== 'D') {
      const v = f.face === 'F' || f.face === 'B'
      rects.push(v ? { x: x + gap, y: f.face === 'F' ? 107 : 5, w: cell - 2 * gap, h: 8, fill: color(c[i]) } : { x: f.face === 'R' ? 107 : 5, y: y + gap, w: 8, h: cell - 2 * gap, fill: color(c[i]) })
    }
  })
  return { rects, arrows }
})
</script>
<template>
  <svg viewBox="0 0 120 120" role="img" aria-label="Última camada vista de cima">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#0d0e11" /></marker></defs>
    <rect x="13" y="13" width="94" height="94" rx="7" fill="#0d0e11" />
    <rect v-for="(r, i) in data.rects" :key="i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" rx="3" :fill="r.fill" />
    <line v-for="(a, i) in data.arrows" :key="`a${i}`" v-bind="{ x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2 }" stroke="#0d0e11" stroke-width="2.6" marker-end="url(#ah)" :marker-start="a.both ? 'url(#ah)' : undefined" />
  </svg>
</template>
<style scoped>svg { display: block; width: 100%; }</style>
