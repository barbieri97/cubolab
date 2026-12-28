<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { Partial3D } from '@core/draw'
import { applyTurn, getPuzzle, invertToken, tokenize, type State } from '@core/puzzle'
import type { PuzzleId } from '@core/types'
import CubeView from './CubeView.vue'

const props = withDefaults(defineProps<{ puzzle: PuzzleId; start: State; alg: string; mask?: Set<number> | null; height?: number; big?: boolean; atEnd?: boolean }>(), { height: 230 })
const tokens = computed(() => tokenize(props.alg))
const states = computed(() => {
  const p = getPuzzle(props.puzzle)
  return tokens.value.reduce<State[]>((acc, t) => [...acc, applyTurn(p, acc.at(-1)!, p.turn(t))], [props.start])
})
const index = ref(0)
const moving = ref<Partial3D | null>(null)
const playing = ref(false)
const speed = ref(1)
let run = 0

watch(() => [props.alg, props.start], () => { stop(); index.value = props.atEnd ? tokens.value.length : 0 }, { immediate: true })
onBeforeUnmount(stop)

function stop(): void { run++; playing.value = false; moving.value = null }

function animate(dir: 1 | -1): Promise<boolean> {
  const id = ++run
  const token = tokens.value[dir === 1 ? index.value : index.value - 1]
  const turn = getPuzzle(props.puzzle).turn(dir === 1 ? token : invertToken(token))
  const ms = (Math.abs(turn.angle) > 2.5 ? 620 : 430) / speed.value
  return new Promise((done) => {
    const t0 = performance.now()
    const step = (now: number): void => {
      if (id !== run) return done(false)
      const t = Math.min(1, Math.max(0, (now - t0) / ms))
      if (t < 1) { moving.value = { turn, progress: t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2 }; requestAnimationFrame(step); return }
      moving.value = null
      index.value += dir
      done(true)
    }
    requestAnimationFrame(step)
  })
}
async function play(): Promise<void> {
  if (playing.value) return stop()
  stop()
  if (index.value === tokens.value.length) index.value = 0
  playing.value = true
  while (index.value < tokens.value.length) {
    if (!(await animate(1))) return
    const id = run
    await new Promise((r) => setTimeout(r, 130 / speed.value))
    if (id !== run) return
  }
  playing.value = false
}
function step(dir: 1 | -1): void {
  stop()
  if (dir === 1 ? index.value < tokens.value.length : index.value > 0) void animate(dir)
}
function jump(i: number): void { stop(); index.value = i }
</script>
<template>
  <div class="player" :class="{ big }">
    <div class="stage" :style="{ height: `${height}px` }">
      <CubeView :puzzle="puzzle" :state="states[Math.min(index, states.length - 1)]" :moving="moving" :mask="mask" />
    </div>
    <div class="tokens mono" aria-label="Movimentos">
      <button v-for="(t, i) in tokens" :key="i" type="button" :class="{ done: i < index, now: i === index && playing }" :title="`Ir até depois de ${t}`" @click="jump(i + 1)">{{ t }}</button>
    </div>
    <div class="controls">
      <button type="button" aria-label="Voltar ao início" @click="jump(0)"><svg viewBox="0 0 16 16"><path d="M3 3v10M13 3 6 8l7 5z" /></svg></button>
      <button type="button" aria-label="Movimento anterior" :disabled="index === 0" @click="step(-1)"><svg viewBox="0 0 16 16"><path d="M11 3 4 8l7 5z" /></svg></button>
      <button type="button" class="play" :aria-label="playing ? 'Pausar' : 'Tocar animação'" @click="play">
        <svg viewBox="0 0 16 16"><path v-if="playing" d="M4 3h3v10H4zM9 3h3v10H9z" /><path v-else d="M4 2.5 13 8l-9 5.5z" /></svg>
      </button>
      <button type="button" aria-label="Próximo movimento" :disabled="index === tokens.length" @click="step(1)"><svg viewBox="0 0 16 16"><path d="m5 3 7 5-7 5z" /></svg></button>
      <button type="button" aria-label="Ir ao final" @click="jump(tokens.length)"><svg viewBox="0 0 16 16"><path d="M13 3v10M3 3l7 5-7 5z" /></svg></button>
      <select v-model.number="speed" aria-label="Velocidade"><option :value="0.5">0,5x</option><option :value="1">1x</option><option :value="2">2x</option><option :value="4">4x</option></select>
    </div>
  </div>
</template>
<style scoped>
.player { display: grid; gap: 10px; min-width: 0; }
.tokens { display: flex; flex-wrap: wrap; gap: 3px; justify-content: center; }
.tokens button { border: 0; background: var(--raised); border-radius: 5px; padding: 3px 7px; font-size: 14px; font-weight: 600; min-width: 30px; }
.big .tokens button { font-size: 20px; padding: 6px 11px; border-radius: 7px; }
.tokens button.done { background: var(--yellow); color: var(--ink); }
.tokens button.now { box-shadow: inset 0 0 0 2px var(--yellow); }
.controls { display: flex; gap: 5px; justify-content: center; align-items: center; }
.controls button { width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 8px; background: var(--raised); }
.controls .play { width: 44px; background: var(--yellow); border-color: var(--yellow); color: var(--ink); }
.controls svg { width: 15px; fill: currentColor; stroke: currentColor; stroke-width: 1.4; stroke-linejoin: round; }
.controls select { height: 34px; border: 1px solid var(--line); border-radius: 8px; background: var(--raised); padding: 0 6px; font-size: 13px; }
</style>
