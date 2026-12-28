<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { defaultView, drawPuzzle, type Hit, type Partial3D } from '@core/draw'
import { getPuzzle, type State } from '@core/puzzle'
import type { PuzzleId } from '@core/types'
import { useApp } from '@/stores/app'

const props = withDefaults(defineProps<{ puzzle: PuzzleId; state: State; moving?: Partial3D | null; mask?: Set<number> | null; orbit?: boolean; label?: string }>(), { orbit: true })
const emit = defineEmits<{ grab: [e: PointerEvent, x: number, y: number] }>()
const app = useApp()
const canvas = ref<HTMLCanvasElement>()
const view = ref(defaultView(props.puzzle))
let hits: Hit[] = []
let frame = 0
let observer: ResizeObserver | null = null

function draw(): void {
  frame = 0
  const el = canvas.value
  if (!el || !el.clientWidth) return
  const dpr = window.devicePixelRatio || 1
  const width = el.clientWidth, height = el.clientHeight
  if (el.width !== Math.round(width * dpr) || el.height !== Math.round(height * dpr)) { el.width = Math.round(width * dpr); el.height = Math.round(height * dpr) }
  const ctx = el.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  const puzzle = getPuzzle(props.puzzle)
  if (props.state.length !== puzzle.facelets.length) return
  hits = drawPuzzle(ctx, { puzzle, state: props.state, view: view.value, width, height, moving: props.moving, mask: props.mask, muted: getComputedStyle(el).getPropertyValue('--muted-sticker').trim() })
}
const schedule = (): void => { frame ||= requestAnimationFrame(draw) }
watch(() => [props.state, props.moving, props.mask, view.value, app.settings.theme], schedule, { flush: 'post' })
watch(() => props.puzzle, (p) => { view.value = defaultView(p); schedule() })
onMounted(() => { observer = new ResizeObserver(schedule); observer.observe(canvas.value!); schedule() })
onBeforeUnmount(() => { observer?.disconnect(); cancelAnimationFrame(frame) })

function startOrbit(e: PointerEvent): void {
  const el = canvas.value!
  el.setPointerCapture(e.pointerId)
  const from = { x: e.clientX, y: e.clientY, ...view.value }
  const move = (m: PointerEvent): void => {
    view.value = { yaw: from.yaw + (m.clientX - from.x) * 0.011, pitch: Math.max(-1.45, Math.min(1.45, from.pitch + (m.clientY - from.y) * 0.011)) }
  }
  const up = (): void => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
}
function down(e: PointerEvent): void {
  if (props.orbit) return startOrbit(e)
  const r = canvas.value!.getBoundingClientRect()
  emit('grab', e, e.clientX - r.left, e.clientY - r.top)
}
const resetView = (): void => { view.value = defaultView(props.puzzle) }
// Um clique antes do quadro pendente usaria posições antigas (ou nenhuma, logo ao abrir a tela).
const freshHits = (): Hit[] => { if (frame) { cancelAnimationFrame(frame); draw() } return hits }
defineExpose({ view, hits: freshHits, canvas, startOrbit, resetView })
</script>
<template>
  <canvas ref="canvas" role="img" :aria-label="label ?? 'Desenho 3D do cubo'" :title="orbit ? 'Arraste para girar a visão; clique duplo para voltar' : undefined" @pointerdown="down" @dblclick="orbit && resetView()" />
</template>
<style scoped>
canvas { display: block; width: 100%; height: 100%; touch-action: none; cursor: grab; }
canvas:active { cursor: grabbing; }
</style>
