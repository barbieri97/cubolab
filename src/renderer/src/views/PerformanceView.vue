<script setup lang="ts">
import { computed, ref } from 'vue'
import { averageOf, best, effective, formatAverage, formatTime, mean10, rolling10, trend } from '@core/stats'
import type { SolveMode } from '@core/types'
import EvolutionChart from '@/components/EvolutionChart.vue'
import Histogram from '@/components/Histogram.vue'
import LevelBar from '@/components/LevelBar.vue'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import { useApp } from '@/stores/app'

const app = useApp()
const mode = ref<SolveMode>('physical'), days = ref(0)
const all = computed(() => app.of(app.puzzle, app.puzzle === '333' ? mode.value : 'physical'))
const valid = computed(() => all.value.filter((s) => Number.isFinite(effective(s))))
const means = computed(() => { const r = rolling10(valid.value.map(effective)); return new Map(valid.value.map((s, i) => [s.id, r[i]])) })
const inRange = computed(() => (days.value ? valid.value.filter((s) => s.createdAt >= Date.now() - days.value * 864e5) : valid.value))
const change = computed(() => trend(all.value))
const trendText = computed(() => {
  const v = change.value
  if (v === null) return { value: '--', note: 'precisa de 20 resoluções' }
  const pct = `${Math.abs(v * 100).toFixed(1).replace('.', ',')}%`
  return Math.abs(v) < 0.005 ? { value: 'Estável', note: 'sobre as 10 anteriores' } : { value: `${v < 0 ? '↓' : '↑'} ${pct}`, note: `${v < 0 ? 'mais rápido' : 'mais lento'} que nas 10 anteriores` }
})
const tiles = computed(() => [
  { label: 'Recorde', value: formatTime(best(all.value), app.settings.decimals), note: 'melhor tempo único' },
  { label: 'Última', value: formatTime(all.value.length ? effective(all.value.at(-1)!) : null, app.settings.decimals), note: 'resolução mais recente' },
  { label: 'ao5', value: formatAverage(averageOf(all.value, 5)), note: 'sem o melhor e o pior' },
  { label: 'ao12', value: formatAverage(averageOf(all.value, 12)), note: 'sem o melhor e o pior' },
  { label: 'Tendência', value: trendText.value.value, note: trendText.value.note, tone: change.value === null || Math.abs(change.value) < 0.005 ? '' : change.value < 0 ? 'good' : 'bad' },
  { label: 'Resoluções', value: String(all.value.length), note: `${all.value.length - valid.value.length} DNF` }
])
</script>
<template>
  <div class="page">
    <header class="page-head"><div><h1>Desempenho</h1><p>Sua evolução em cada cubo, medida pela média das 10 últimas resoluções válidas.</p></div><PuzzlePicker /></header>
    <template v-if="all.length">
      <section class="panel top">
        <div class="hero"><span class="soft">Média das 10 últimas</span><strong class="num">{{ formatAverage(mean10(all)) }}</strong></div>
        <LevelBar :puzzle="app.puzzle" :solves="all" />
      </section>
      <section class="tiles">
        <div v-for="t in tiles" :key="t.label" class="panel"><span class="soft small">{{ t.label }}</span><strong class="num" :class="t.tone">{{ t.value }}</strong><span class="soft small">{{ t.note }}</span></div>
      </section>
      <div class="row">
        <button v-for="[d, n] in ([[7, '7 dias'], [30, '30 dias'], [90, '90 dias'], [0, 'Tudo']] as const)" :key="d" class="btn small" :class="{ on: days === d }" :aria-pressed="days === d" @click="days = d">{{ n }}</button>
        <select v-if="app.puzzle === '333'" v-model="mode" class="input origin" aria-label="Origem"><option value="physical">Cubo físico</option><option value="virtual">Cubo virtual</option></select>
        <RouterLink class="link end" to="/historico">Ver tabela e apagar resultados</RouterLink>
      </div>
      <div v-if="inRange.length" class="charts">
        <section class="panel"><h2>Evolução dos tempos</h2><EvolutionChart :solves="inRange" :means="means" /></section>
        <section class="panel"><h2>Onde seus tempos se concentram</h2><Histogram :solves="inRange" /></section>
      </div>
      <p v-else class="panel soft">Nenhuma resolução válida neste período.</p>
    </template>
    <div v-else class="panel empty">
      <h2>Ainda não há tempos aqui</h2><p>Faça 10 resoluções para o app estimar seu nível e começar a desenhar sua evolução.</p>
      <div class="row"><RouterLink class="btn primary" to="/">Ir ao cronômetro</RouterLink><button v-if="mode === 'virtual' && app.puzzle === '333'" class="btn" @click="mode = 'physical'">Ver cubo físico</button></div>
    </div>
  </div>
</template>
<style scoped>
.top { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 20px 48px; align-items: center; }
.hero { display: grid; }
.hero strong { font-size: 68px; font-weight: 780; font-stretch: 114%; line-height: 1; letter-spacing: -0.04em; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.tiles .panel { padding: 14px 16px; display: grid; align-content: start; line-height: 1.35; }
.tiles strong { font-size: 24px; font-weight: 720; }
.tiles .good { color: var(--good); } .tiles .bad { color: var(--bad); }
.origin { width: auto; height: 32px; font-size: 13px; background: var(--raised); }
.end { margin-left: auto; }
.charts { display: grid; grid-template-columns: minmax(0, 2.1fr) minmax(0, 1fr); gap: 16px; }
.charts h2 { margin-bottom: 14px; font-size: 17px; }
</style>
