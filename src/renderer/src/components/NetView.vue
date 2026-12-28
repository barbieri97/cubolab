<script setup lang="ts">
import { computed } from 'vue'
import { netPolygons, stickerColor } from '@core/draw'
import { colorsOf, getPuzzle, type State } from '@core/puzzle'
import type { PuzzleId } from '@core/types'
const props = defineProps<{ puzzle: PuzzleId; state: State }>()
const net = computed(() => netPolygons(getPuzzle(props.puzzle)).map((p) => p.points.map((q) => q.map((v) => v.toFixed(3)).join()).join(' ')))
const colors = computed(() => colorsOf(getPuzzle(props.puzzle), props.state).map((c) => stickerColor(getPuzzle(props.puzzle), c)))
const box = computed(() => (props.puzzle === 'pyra' ? '-0.15 -0.1 4.3 3.75' : '-0.05 -0.05 8.46 6.34'))
</script>
<template>
  <svg :viewBox="box" role="img" aria-label="Cubo planificado"><polygon v-for="(p, i) in net" :key="i" :points="p" :fill="colors[i]" stroke="#0d0e11" stroke-width="0.05" stroke-linejoin="round" /></svg>
</template>
<style scoped>svg { display: block; width: 100%; height: auto; }</style>
