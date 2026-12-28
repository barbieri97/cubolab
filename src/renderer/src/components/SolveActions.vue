<script setup lang="ts">
import type { Penalty, Solve } from '@core/types'
import { useApp } from '@/stores/app'
const props = defineProps<{ solve: Solve }>()
const app = useApp()
const toggle = (p: Penalty): Promise<void> => app.setPenalty(props.solve.id, props.solve.penalty === p ? 'none' : p)
</script>
<template>
  <div class="row acts">
    <button class="btn small" :class="{ on: solve.penalty === 'plus2' }" :aria-pressed="solve.penalty === 'plus2'" @click="toggle('plus2')">+2</button>
    <button class="btn small" :class="{ on: solve.penalty === 'dnf' }" :aria-pressed="solve.penalty === 'dnf'" @click="toggle('dnf')">DNF</button>
    <button class="btn small danger" @click="app.removeSolves([solve.id])">Apagar</button>
    <RouterLink v-if="solve.penalty !== 'dnf'" class="btn small" :to="{ path: '/arte', query: { id: solve.id } }">Criar arte</RouterLink>
  </div>
</template>
<style scoped>.acts { justify-content: center; gap: 7px; }</style>
