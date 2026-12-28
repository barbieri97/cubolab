<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { hitTest, project, type Partial3D } from '@core/draw'
import { applyAlg, applyTurn, getPuzzle, invertToken, isSolved, rotate, solvedState, type V3 } from '@core/puzzle'
import { best, effective, formatAverage, formatTime, mean10 } from '@core/stats'
import CubeView from '@/components/CubeView.vue'
import { nextScramble } from '@/scrambler'
import { useApp } from '@/stores/app'

const app = useApp()
const cube = getPuzzle('333')
const state = shallowRef(solvedState(cube)), moving = shallowRef<Partial3D | null>(null)
const view = ref<InstanceType<typeof CubeView>>()
const history = ref<string[]>([]), moves = ref(0), scramble = ref(''), busy = ref(false)
const status = ref<'free' | 'ready' | 'running' | 'done'>('free')
const elapsed = ref(0)
let startedAt = 0, clock = 0, anim = 0
let finish: (() => void) | null = null

const solves = computed(() => app.of('333', 'virtual'))
const ROTATION = /^[xyz]/

function tick(): void { elapsed.value = performance.now() - startedAt; clock = requestAnimationFrame(tick) }
onBeforeUnmount(() => { cancelAnimationFrame(clock); cancelAnimationFrame(anim); removeEventListener('keydown', key) })

/** Anima de `from` até o fim; um novo movimento conclui o anterior na hora. */
function turn(token: string, from = 0, record = true): void {
  finish?.()
  const t = cube.turn(token)
  const settle = (): void => {
    cancelAnimationFrame(anim); finish = null; moving.value = null
    state.value = applyTurn(cube, state.value, t)
    void after(token, record)
  }
  finish = settle
  const t0 = performance.now(), ms = 150 * (1 - from)
  const step = (now: number): void => {
    const k = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1
    if (k >= 1) return settle()
    moving.value = { turn: t, progress: from + (1 - from) * (1 - (1 - k) ** 2) }
    anim = requestAnimationFrame(step)
  }
  anim = requestAnimationFrame(step)
}
async function after(token: string, record: boolean): Promise<void> {
  if (record) history.value.push(token)
  if (ROTATION.test(token)) return
  if (record) moves.value++
  if (status.value === 'ready') { status.value = 'running'; startedAt = performance.now(); tick() }
  if (status.value === 'running' && isSolved(cube, state.value)) {
    cancelAnimationFrame(clock)
    elapsed.value = performance.now() - startedAt
    status.value = 'done'
    const old = best(solves.value)
    const s = await app.addSolve({ puzzle: '333', mode: 'virtual', timeMs: Math.max(1, elapsed.value), penalty: 'none', scramble: scramble.value })
    app.toast(old !== null && effective(s) < old ? 'Novo recorde no cubo virtual!' : 'Resolvido! Tempo salvo.')
  }
}
function clear(): void { finish?.(); cancelAnimationFrame(clock); history.value = []; moves.value = 0; elapsed.value = 0 }
async function mix(): Promise<void> {
  busy.value = true
  const s = await nextScramble('333')
  clear(); scramble.value = s; state.value = applyAlg(cube, solvedState(cube), s); status.value = 'ready'; busy.value = false
}
function reset(): void { clear(); scramble.value = ''; state.value = solvedState(cube); status.value = 'free'; view.value?.resetView() }
function undo(): void { finish?.(); const t = history.value.pop(); if (t && status.value !== 'done') { turn(invertToken(t), 0, false); if (!ROTATION.test(t)) moves.value++ } }

function key(e: KeyboardEvent): void {
  if (e.target instanceof HTMLElement && e.target.closest('input, select, textarea')) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return undo() }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  const k = e.key.toLowerCase()
  const base = 'rludfbmes'.includes(k) && k.length === 1 ? k.toUpperCase() : 'xyz'.includes(k) && k.length === 1 ? k : null
  if (base) turn(base + (e.shiftKey ? "'" : ''))
}
onMounted(() => addEventListener('keydown', key))

// Rotação positiva em torno de x, y e z, para as camadas 1 (R, U, F), 2 (fatia) e 3 (L, D, B).
const POSITIVE: Record<string, string[]> = { R: ["R'", 'M', 'L'], U: ["U'", 'E', 'D'], F: ["F'", "S'", 'B'] }
function grab(e: PointerEvent, x: number, y: number): void {
  const v = view.value!, el = v.canvas!
  finish?.()
  const id = hitTest(v.hits(), x, y)
  if (id === null) return v.startOrbit(e)
  el.setPointerCapture(e.pointerId)
  const f = cube.facelets[id]
  const camera = { puzzle: cube, view: v.view, width: el.clientWidth, height: el.clientHeight }
  const options = Object.entries({ R: [1, 0, 0], U: [0, 1, 0], F: [0, 0, 1] } as Record<string, V3>).filter(([, a]) => Math.abs(a[0] * f.normal[0] + a[1] * f.normal[1] + a[2] * f.normal[2]) < 0.5).map(([face, axis]) => {
    const a = project(f.center, camera), b = project(rotate(f.center, axis, 0.02), camera)
    return { face, perRad: [(b[0] - a[0]) / 0.02, (b[1] - a[1]) / 0.02] }
  })
  let chosen: { token: string; perRad: number[] } | null = null, angle = 0
  const move = (m: PointerEvent): void => {
    const d = [m.clientX - e.clientX, m.clientY - e.clientY]
    if (!chosen) {
      if (Math.hypot(...d) < 7) return
      const fit = (o: (typeof options)[number]): number => Math.abs(d[0] * o.perRad[0] + d[1] * o.perRad[1]) / Math.hypot(...o.perRad)
      const o = options.sort((a, b) => fit(b) - fit(a))[0]
      chosen = { token: POSITIVE[o.face][cube.turn(o.face).layerOf[f.piece] - 1], perRad: o.perRad }
    }
    angle = (d[0] * chosen.perRad[0] + d[1] * chosen.perRad[1]) / (chosen.perRad[0] ** 2 + chosen.perRad[1] ** 2)
    angle = Math.max(-Math.PI, Math.min(Math.PI, angle))
    const t = cube.turn(angle >= 0 ? chosen.token : invertToken(chosen.token))
    moving.value = { turn: t, progress: Math.abs(angle) / (Math.PI / 2) }
  }
  const up = (): void => {
    for (const n of ['pointerup', 'pointercancel']) el.removeEventListener(n, up)
    el.removeEventListener('pointermove', move)
    if (!chosen) return
    const quarters = Math.abs(angle) < 0.32 ? 0 : Math.max(1, Math.round(Math.abs(angle) / (Math.PI / 2)))
    const token = angle >= 0 ? chosen.token : invertToken(chosen.token)
    moving.value = null
    if (quarters === 1) turn(token, Math.min(1, Math.abs(angle) / (Math.PI / 2)))
    else if (quarters === 2) turn(`${token[0]}2${token.endsWith("'") ? "'" : ''}`, Math.min(1, Math.abs(angle) / Math.PI))
  }
  el.addEventListener('pointermove', move)
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, up)
}
</script>
<template>
  <div class="virtual">
    <section class="stage">
      <CubeView ref="view" puzzle="333" :state="state" :moving="moving" :orbit="false" label="Cubo 3x3 interativo" @grab="grab" />
      <div class="time"><output class="num">{{ formatTime(elapsed, status === 'done' ? app.settings.decimals : 1) }}</output><span class="soft">{{ moves }} movimentos</span></div>
    </section>
    <aside>
      <div><h1>Cubo virtual</h1><p class="soft">{{ { free: 'Brinque à vontade ou embaralhe para valer tempo.', ready: 'O tempo começa no seu primeiro giro.', running: 'Valendo!', done: 'Resolvido. Embaralhe para tentar de novo.' }[status] }}</p></div>
      <button class="btn primary" :disabled="busy" @click="mix">Embaralhar</button>
      <div class="two"><button class="btn" :disabled="!history.length || status === 'done'" @click="undo">Desfazer</button><button class="btn" @click="reset">Reiniciar</button></div>
      <p v-if="scramble" class="mono small soft">{{ scramble }}</p>
      <dl class="panel"><div><dt>Recorde</dt><dd class="num">{{ formatTime(best(solves), app.settings.decimals) }}</dd></div><div><dt>Média das 10</dt><dd class="num">{{ formatAverage(mean10(solves)) }}</dd></div><div><dt>Resoluções</dt><dd class="num">{{ solves.length }}</dd></div></dl>
      <div class="help soft">
        <p><strong>Girar camada:</strong> arraste um adesivo.</p><p><strong>Girar a visão:</strong> arraste o fundo.</p>
        <p><strong>Teclado:</strong> <kbd>R</kbd> <kbd>L</kbd> <kbd>U</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>B</kbd> <kbd>M</kbd> <kbd>E</kbd> <kbd>S</kbd>. Com <kbd>Shift</kbd>, gira ao contrário. <kbd>X</kbd> <kbd>Y</kbd> <kbd>Z</kbd> viram o cubo.</p>
        <p>Estes tempos ficam separados dos do cubo físico.</p>
      </div>
    </aside>
  </div>
</template>
<style scoped>
.virtual { display: grid; grid-template-columns: minmax(0, 1fr) 300px; height: 100%; }
.stage { position: relative; min-width: 0; min-height: 0; }
.time { position: absolute; top: 24px; left: 32px; display: grid; pointer-events: none; }
.time output { font-size: 62px; font-weight: 780; font-stretch: 114%; line-height: 1; letter-spacing: -0.04em; }
aside { background: var(--panel); border-left: 1px solid var(--line); padding: 28px 24px; display: grid; gap: 16px; align-content: start; overflow-y: auto; }
aside p { margin-top: 5px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
dl { margin: 0; background: var(--bg); padding: 12px 16px; display: grid; gap: 4px; }
dl div { display: flex; justify-content: space-between; } dt { color: var(--soft); } dd { margin: 0; font-weight: 700; }
.help { font-size: 13.5px; display: grid; gap: 4px; } .help strong { color: var(--text); }
kbd { font: 600 12px var(--mono); background: var(--raised); border: 1px solid var(--line); border-radius: 4px; padding: 1px 5px; color: var(--text); }
</style>
