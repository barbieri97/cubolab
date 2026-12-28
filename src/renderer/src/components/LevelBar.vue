<script setup lang="ts">
import { computed } from 'vue'
import { LEVEL_LIMITS } from '@core/stats'
import { LEVELS, type PuzzleId, type Solve } from '@core/types'
import { levelInfo } from '@/level'
const props = defineProps<{ puzzle: PuzzleId; solves: Solve[] }>()
const info = computed(() => levelInfo(props.puzzle, props.solves))
const active = computed(() => LEVELS.findIndex((l) => l.id === info.value.level))
const t = (s: number): string => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s} s`)
const ranges = computed(() => { const [a, b] = LEVEL_LIMITS[props.puzzle]; return [`${t(a)} ou mais`, `de ${t(b)} a ${t(a)}`, `abaixo de ${t(b)}`] })
</script>
<template>
  <div class="level">
    <h2>{{ info.level ? `Nível ${info.name.toLowerCase()}` : info.name }}</h2>
    <ol><li v-for="(l, i) in LEVELS" :key="l.id" :class="{ on: i <= active }" :aria-current="i === active || undefined"><strong>{{ l.name }}</strong><span>{{ ranges[i] }}</span></li></ol>
    <p class="soft small">{{ info.hint }}</p>
  </div>
</template>
<style scoped>
.level { display: grid; gap: 10px; }
ol { list-style: none; margin: 0; padding: 4px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: #0d0e11; border-radius: 11px; }
li { display: grid; padding: 8px 12px; border-radius: 7px; background: #3b404b; color: #f1f2f4; font-size: 13px; line-height: 1.35; }
li.on { background: var(--yellow); color: var(--ink); }
</style>
