<script setup lang="ts">
import { computed } from 'vue'
import { GOALS } from '@content/index'
import { LEVELS } from '@core/types'
import GoalItem from '@/components/GoalItem.vue'
import LevelBar from '@/components/LevelBar.vue'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import { useApp } from '@/stores/app'
const app = useApp()
const groups = computed(() => LEVELS.map((l) => ({ ...l, goals: GOALS.filter((g) => g.puzzle === app.puzzle && g.level === l.id) })))
const done = (gs: { id: string }[]): number => gs.filter((g) => app.goals.has(g.id)).length
</script>
<template>
  <div class="page">
    <header class="page-head"><div><h1>Metas e nível</h1><p>O nível vem dos seus tempos. As metas são o que você já domina: marque conforme conseguir.</p></div><PuzzlePicker /></header>
    <section class="panel"><LevelBar :puzzle="app.puzzle" :solves="app.current" /><p class="soft small note">O nível usa a média das 10 últimas resoluções válidas. As faixas são uma referência do CuboLab, não um padrão oficial.</p></section>
    <div class="cols">
      <section v-for="g in groups" :key="g.id" class="panel">
        <header><h2>{{ g.name }}</h2><span class="soft num">{{ done(g.goals) }} de {{ g.goals.length }}</span></header>
        <div class="bar" aria-hidden="true"><i v-for="(x, i) in g.goals" :key="x.id" :class="{ on: i < done(g.goals) }" /></div>
        <GoalItem v-for="x in g.goals" :key="x.id" :goal="x" link />
      </section>
    </div>
  </div>
</template>
<style scoped>
.note { margin-top: 6px; }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; align-items: start; }
.cols header { display: flex; justify-content: space-between; align-items: baseline; }
.bar { display: flex; gap: 3px; margin: 12px 0; padding: 3px; background: #0d0e11; border-radius: 7px; } .bar i { flex: 1; height: 13px; border-radius: 4px; background: #3b404b; } .bar i.on { background: var(--green); }
</style>
