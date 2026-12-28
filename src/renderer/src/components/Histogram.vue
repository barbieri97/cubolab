<script setup lang="ts">
import { computed, ref } from 'vue'
import { effective } from '@core/stats'
import type { Solve } from '@core/types'
const props = defineProps<{ solves: Solve[] }>()
const hover = ref<number | null>(null)
const bins = computed(() => {
  const t = props.solves.map((s) => effective(s) / 1000).sort((a, b) => a - b)
  const lo = t[Math.floor(t.length * 0.02)], hi = t[Math.ceil(t.length * 0.97) - 1] ?? lo
  const step = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300].find((s) => (hi - lo) / s <= 9) ?? 600
  const from = Math.floor(lo / step) * step, n = Math.max(1, Math.floor((hi - from) / step) + 1)
  const out = Array.from({ length: n }, (_, i) => ({ a: from + i * step, b: from + (i + 1) * step, n: 0 }))
  t.forEach((v) => out[Math.max(0, Math.min(n - 1, Math.floor((v - from) / step)))].n++)
  return out
})
const max = computed(() => Math.max(...bins.value.map((b) => b.n)))
const f = (s: number): string => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s).replace('.', ','))
const range = (i: number): string => {
  const b = bins.value[i], many = bins.value.length > 1
  return many && i === 0 ? `até ${f(b.b)}` : many && i === bins.value.length - 1 ? `${f(b.a)} ou mais` : `${f(b.a)} a ${f(b.b)}`
}
</script>
<template>
  <div class="hist" role="img" :aria-label="`Distribuição: ${bins.map((b, i) => `${range(i)} s, ${b.n}`).join('; ')}`">
    <div v-for="(b, i) in bins" :key="b.a" class="col" @pointerenter="hover = i" @pointerleave="hover = null">
      <span class="count num">{{ b.n === max || hover === i ? b.n : '' }}</span>
      <div class="bar" :style="{ height: `${(b.n / max) * 150}px` }" />
      <span class="soft lab num">{{ f(b.a) }}</span>
    </div>
  </div>
  <p class="soft small cap">{{ hover === null ? 'Tempo inicial de cada faixa, em segundos' : `${range(hover)} s: ${bins[hover].n} ${bins[hover].n === 1 ? 'resolução' : 'resoluções'}` }}</p>
</template>
<style scoped>
.hist { display: flex; align-items: end; height: 210px; }
.col { flex: 1; display: grid; justify-items: center; align-content: end; height: 100%; }
.bar { width: 72%; max-width: 24px; background: var(--series); border-radius: 4px 4px 0 0; }
.col:hover .bar { filter: brightness(1.2); }
.count { font-weight: 700; font-size: 13px; height: 20px; }
.lab { border-top: 1px solid var(--line); width: 100%; text-align: center; font-size: 12px; padding-top: 5px; }
.cap { margin-top: 8px; }
</style>
