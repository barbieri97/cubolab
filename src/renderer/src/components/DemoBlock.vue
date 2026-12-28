<script setup lang="ts">
import { computed } from 'vue'
import { maskFor, type MaskName } from '@core/masks'
import { applyAlg, caseState, getPuzzle, solvedState } from '@core/puzzle'
import type { PuzzleId } from '@core/types'
import AlgPlayer from './AlgPlayer.vue'
import RichText from './RichText.vue'
const props = defineProps<{ puzzle: PuzzleId; title: string; text?: string; alg: string; from: 'case' | 'solved'; mask?: MaskName }>()
const start = computed(() => {
  const p = getPuzzle(props.puzzle)
  // Demonstrações de notação começam do cubo montado, já na posição de estudo (branco embaixo).
  return props.from === 'case' ? caseState(p, props.alg) : applyAlg(p, solvedState(p), props.puzzle === 'pyra' ? '' : 'z2')
})
const mask = computed(() => maskFor(props.puzzle, props.mask))
</script>
<template>
  <figure class="panel">
    <figcaption><strong>{{ title }}</strong><p v-if="text" class="soft"><RichText :text="text" /></p></figcaption>
    <AlgPlayer :puzzle="puzzle" :start="start" :alg="alg" :mask="mask" :height="210" />
  </figure>
</template>
<style scoped>
figure { margin: 0; padding: 16px; display: grid; grid-template-rows: 1fr auto; gap: 8px; }
figcaption p { font-size: 14px; margin-top: 3px; line-height: 1.45; }
</style>
