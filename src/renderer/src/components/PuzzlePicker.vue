<script setup lang="ts">
import { PUZZLES } from '@core/types'
import { useApp } from '@/stores/app'
const app = useApp()
</script>
<template>
  <div class="picker" role="group" aria-label="Tipo de cubo">
    <button v-for="p in PUZZLES" :key="p.id" type="button" :aria-pressed="app.puzzle === p.id" @click="app.puzzle = p.id">{{ p.short }}</button>
  </div>
</template>
<style scoped>
.picker { display: inline-flex; gap: 3px; padding: 4px; background: #0d0e11; border-radius: 11px; }
button { min-height: 34px; padding: 0 15px; border: 0; border-radius: 7px; background: #3b404b; color: #f1f2f4; font-weight: 650; }
button:hover { background: #4b515e; }
button[aria-pressed='true'] { background: var(--yellow); color: var(--ink); }
</style>
