<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { applyAlg, getPuzzle, solvedState } from '@core/puzzle'
import { averageOf, best, effective, formatAverage, formatTime, mean10 } from '@core/stats'
import { onPuzzle, type Penalty, type Solve } from '@core/types'
import CubeView from '@/components/CubeView.vue'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import SolveActions from '@/components/SolveActions.vue'
import { levelInfo } from '@/level'
import { nextScramble } from '@/scrambler'
import { useApp } from '@/stores/app'
import { useTimer } from '@/timer'

const app = useApp()
const scramble = ref(''), shown = ref(app.puzzle)
const lastId = ref<number | null>(null)
const state = computed(() => applyAlg(getPuzzle(shown.value), solvedState(getPuzzle(shown.value)), scramble.value))
const last = computed(() => app.current.find((s) => s.id === lastId.value) ?? null)
const recent = computed(() => app.current.slice(-10).reverse())
const info = computed(() => levelInfo(app.puzzle, app.current))

let request = 0
async function newScramble(): Promise<void> {
  const id = ++request, p = app.puzzle
  scramble.value = ''; shown.value = p
  const s = await nextScramble(p)
  if (id === request) scramble.value = s
}

const { phase, elapsed, cancel } = useTimer({
  inspection: () => app.settings.inspection,
  enabled: () => !!scramble.value,
  onStop: async (ms, inspected) => {
    // Regulamento WCA A4d: começar aos 15 s soma 2 s; aos 17 s, a tentativa não vale.
    const penalty: Penalty = inspected === null || inspected < 15000 ? 'none' : inspected < 17000 ? 'plus2' : 'dnf'
    const before = best(app.current)
    const solve: Solve = await app.addSolve({ puzzle: shown.value, mode: 'physical', timeMs: Math.max(1, ms), penalty, scramble: scramble.value })
    lastId.value = solve.id
    if (before !== null && effective(solve) < before) app.toast(`Novo recorde ${onPuzzle(solve.puzzle)}!`)
    void newScramble()
  }
})
onMounted(newScramble)
watch(() => app.puzzle, () => { cancel(); lastId.value = null; elapsed.value = 0; void newScramble() })
watch(phase, (p) => { app.focus = p !== 'idle'; if (p !== 'idle') (document.activeElement as HTMLElement | null)?.blur() })
onBeforeUnmount(() => { app.focus = false })

// Sem soltar o foco, a próxima barra de espaço mudaria a caixa em vez de armar o cronômetro.
function toggleInspection(e: Event): void { (e.target as HTMLElement).blur(); void app.saveSettings({ inspection: !app.settings.inspection }) }

const inspecting = computed(() => phase.value === 'inspecting' || phase.value === 'inspectArmed')
const face = computed(() => {
  if (inspecting.value) { const s = elapsed.value / 1000; return s >= 17 ? 'DNF' : s >= 15 ? '+2' : String(15 - Math.floor(s)) }
  if (phase.value === 'running') return app.settings.hideTime ? 'resolvendo' : formatTime(elapsed.value, 1)
  if (phase.value === 'armed') return formatTime(0, app.settings.decimals)
  return last.value ? formatTime(effective(last.value), app.settings.decimals) : formatTime(0, app.settings.decimals)
})
const tip = computed(() => ({
  idle: scramble.value ? 'Segure a barra de espaço e solte para começar' : 'Preparando o embaralhamento…',
  armed: app.settings.inspection ? 'Solte para inspecionar' : 'Solte para começar',
  inspecting: elapsed.value > 12000 ? 'Comece já!' : elapsed.value > 8000 ? '8 segundos já passaram' : 'Inspecione; segure e solte a barra para começar',
  inspectArmed: 'Solte para começar', running: 'Aperte a barra de espaço para parar'
}[phase.value]))
const tiles = computed(() => [
  { label: 'Recorde', value: formatTime(best(app.current), app.settings.decimals) },
  { label: 'Média das 10 últimas', value: formatAverage(mean10(app.current)) },
  { label: 'Média de 5 (ao5)', value: formatAverage(averageOf(app.current, 5)) },
  { label: 'Média de 12 (ao12)', value: formatAverage(averageOf(app.current, 12)) }
])
</script>
<template>
  <div class="timer" :class="[phase, { busy: phase !== 'idle' }]">
    <header class="hide">
      <PuzzlePicker />
      <label class="opt"><input type="checkbox" :checked="app.settings.inspection" @change="toggleInspection" /> Inspeção de 15 s</label>
      <button class="btn small" @click="newScramble">Trocar embaralhamento</button>
    </header>
    <p class="scramble mono hide" :class="{ long: app.puzzle === '444' }" aria-label="Embaralhamento">{{ scramble || '…' }}</p>
    <div class="clock">
      <output class="num" :class="{ word: face === 'resolvendo' }">{{ face }}</output>
      <p>{{ tip }}</p>
      <div class="after"><SolveActions v-if="phase === 'idle' && last" :solve="last" /></div>
    </div>
    <footer class="hide">
      <section class="panel stats">
        <div v-for="t in tiles" :key="t.label"><span class="soft small">{{ t.label }}</span><strong class="num">{{ t.value }}</strong></div>
        <p class="lv"><strong>{{ info.name }}.</strong> <span class="soft">{{ info.hint }}</span></p>
      </section>
      <section class="panel recent">
        <h2>Últimas resoluções</h2>
        <ol v-if="recent.length">
          <li v-for="s in recent" :key="s.id">
            <span class="num">{{ formatTime(effective(s), app.settings.decimals) }}<small v-if="s.penalty === 'plus2'" class="soft"> +2</small></span>
            <button :aria-label="`Apagar ${formatTime(effective(s))}`" title="Apagar resultado" @click="app.removeSolves([s.id])">×</button>
          </li>
        </ol>
        <p v-else class="soft">Embaralhe o cubo como indicado e faça a primeira resolução.</p>
      </section>
      <section class="panel cube"><CubeView :puzzle="shown" :state="state" label="Como o cubo fica depois de embaralhado" /></section>
    </footer>
  </div>
</template>
<style scoped>
.timer { min-height: 100%; display: grid; grid-template-rows: auto auto minmax(230px, 1fr) auto; padding: 22px 28px 24px; gap: 16px; }
header { display: flex; align-items: center; gap: 14px 20px; flex-wrap: wrap; }
header .btn { margin-left: auto; }
.opt { display: flex; gap: 8px; align-items: center; font-weight: 580; }
.opt input { width: 17px; height: 17px; accent-color: var(--yellow); }
.hide { transition: opacity 0.15s; }
.busy .hide { opacity: 0; pointer-events: none; }
.inspecting .scramble, .inspectArmed .scramble { opacity: 0; }
.scramble { font-size: 25px; font-weight: 600; text-align: center; line-height: 1.5; word-spacing: 0.22em; text-wrap: balance; padding: 6px 2vw 0; }
.scramble.long { font-size: 18px; }
.clock { display: grid; place-content: center; text-align: center; justify-items: center; }
output { display: block; font-size: clamp(110px, 17vw, 230px); font-weight: 780; font-stretch: 118%; line-height: 0.95; letter-spacing: -0.045em; }
output.word { font-size: 70px; }
.armed output, .inspectArmed output { color: var(--good); }
.inspecting output { color: var(--accent-text); }
.clock p { color: var(--soft); font-size: 17px; margin-top: 22px; }
.after { min-height: 46px; padding-top: 12px; }
footer { display: grid; grid-template-columns: minmax(250px, 1.2fr) minmax(220px, 1fr) 220px; gap: 16px; align-items: stretch; }
.stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; align-content: space-between; }
.stats div { display: grid; line-height: 1.25; }
.stats div strong { font-size: 23px; font-weight: 720; }
.lv { grid-column: 1 / -1; font-size: 13.5px; line-height: 1.4; }
.recent h2 { font-size: 16px; margin-bottom: 8px; }
ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1px 18px; }
li { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
li button { border: 0; background: none; color: var(--soft); font-size: 18px; line-height: 1; width: 26px; height: 25px; border-radius: 6px; }
li button:hover { color: var(--bad); background: var(--raised); }
.cube { padding: 6px; height: 208px; }
</style>
