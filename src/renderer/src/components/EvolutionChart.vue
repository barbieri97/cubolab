<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { effective, formatAverage, formatTime } from '@core/stats'
import type { Solve } from '@core/types'
import { formatDate } from '@/level'

const props = defineProps<{ solves: Solve[]; /** média móvel já calculada sobre todo o histórico, por id */ means: Map<number, number | null> }>()
const H = 300, L = 58, R = 74, T = 16, B = 30
const box = ref<HTMLElement>(), width = ref(800), hover = ref<number | null>(null)
let ro: ResizeObserver
onMounted(() => { ro = new ResizeObserver(([e]) => { width.value = e.contentRect.width }); ro.observe(box.value!) })
onBeforeUnmount(() => ro?.disconnect())

const points = computed(() => props.solves.map((s) => ({ s, t: effective(s), m: props.means.get(s.id) ?? null })))
const scale = computed(() => {
  // O topo é cortado no percentil 97 para um único tempo absurdo não achatar o gráfico.
  const sorted = points.value.map((p) => p.t).sort((a, b) => a - b)
  const top = Math.max(sorted[Math.floor((sorted.length - 1) * 0.97)] ?? 1, ...points.value.map((p) => p.m ?? 0)) * 1.06
  const raw = top / 1000 / 4
  const step = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800].find((s) => s >= raw) ?? raw
  const max = Math.ceil(top / 1000 / step) * step
  return { max: max * 1000, ticks: Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step) }
})
const x = (i: number): number => L + ((width.value - L - R) * (points.value.length < 2 ? 0.5 : i / (points.value.length - 1)))
const y = (ms: number): number => T + (H - T - B) * (1 - Math.min(1, ms / scale.value.max))
const line = computed(() => points.value.map((p, i) => (p.m === null ? '' : `${i && points.value[i - 1].m !== null ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.m).toFixed(1)}`)).join(''))
const last = computed(() => { const p = points.value.at(-1); return p?.m ? { x: x(points.value.length - 1), y: y(p.m), m: p.m } : null })
const tick = (s: number): string => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${String(s).replace('.', ',')} s`)
const xTicks = computed(() => { const n = points.value.length; return [...new Set([0, Math.floor((n - 1) / 2), n - 1])] })
function move(e: PointerEvent): void {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect(), n = points.value.length
  hover.value = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / (width.value - L - R)) * (n - 1)))) || 0
}
const h = computed(() => (hover.value === null ? null : points.value[hover.value] ?? null))
</script>
<template>
  <div ref="box" class="chart">
    <svg :width="width" :height="H" role="img" aria-label="Evolução dos tempos e da média móvel de 10" @pointermove="move" @pointerleave="hover = null">
      <g v-for="t in scale.ticks" :key="t"><line :x1="L" :x2="width - R" :y1="y(t * 1000)" :y2="y(t * 1000)" class="grid" /><text :x="L - 10" :y="y(t * 1000) + 4" text-anchor="end">{{ tick(t) }}</text></g>
      <text v-for="i in xTicks" :key="i" :x="x(i)" :y="H - 8" text-anchor="middle">{{ points[i] ? formatDate(points[i].s.createdAt, false) : '' }}</text>
      <line v-if="h" :x1="x(hover!)" :x2="x(hover!)" :y1="T" :y2="H - B" class="cross" />
      <circle v-for="(p, i) in points" :key="p.s.id" :cx="x(i)" :cy="y(p.t)" :r="points.length > 150 ? 2.5 : 4" class="dot" :class="{ hot: hover === i }" />
      <path :d="line" class="line" />
      <template v-if="last"><circle :cx="last.x" :cy="last.y" r="5" class="end" /><text :x="last.x + 11" :y="last.y + 5" class="label">{{ formatAverage(last.m) }}</text></template>
    </svg>
    <div v-if="h" class="tip" :style="{ left: `${Math.min(width - 190, Math.max(0, x(hover!) + 12))}px`, top: `${T}px` }">
      <strong class="num">{{ formatTime(h.t) }}</strong><span v-if="h.m">Média das 10: <b class="num">{{ formatAverage(h.m) }}</b></span><span>{{ formatDate(h.s.createdAt) }}</span>
    </div>
    <div class="legend soft small"><span><i class="k-dot" />Cada resolução</span><span><i class="k-line" />Média das 10 últimas</span></div>
  </div>
</template>
<style scoped>
.chart { position: relative; min-width: 0; }
svg { display: block; }
text { fill: var(--soft); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.grid { stroke: var(--line); }
.cross { stroke: var(--soft); }
.dot { fill: var(--soft); opacity: 0.5; stroke: var(--panel); stroke-width: 1; }
.dot.hot { opacity: 1; r: 5.5px; }
.line { fill: none; stroke: var(--series); stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
.end { fill: var(--series); stroke: var(--panel); stroke-width: 2; }
.label { fill: var(--text); font-weight: 700; font-size: 14px; }
.tip { position: absolute; pointer-events: none; display: grid; padding: 9px 12px; border-radius: 9px; background: var(--raised); border: 1px solid var(--line); font-size: 13px; width: 185px; }
.tip strong { font-size: 18px; }
.legend { display: flex; gap: 20px; padding: 6px 0 0 58px; }
.legend span { display: flex; align-items: center; gap: 7px; }
.k-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--soft); opacity: 0.6; }
.k-line { width: 18px; height: 3px; border-radius: 2px; background: var(--series); }
</style>
