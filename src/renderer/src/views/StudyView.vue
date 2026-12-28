<script setup lang="ts">
import { computed } from 'vue'
import { ARTICLES, GOALS } from '@content/index'
import { LEVELS } from '@core/types'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import { levelInfo } from '@/level'
import { useApp } from '@/stores/app'
const app = useApp()
const info = computed(() => levelInfo(app.puzzle, app.current))
const groups = computed(() => LEVELS.map((l) => ({
  ...l, articles: ARTICLES.filter((a) => a.puzzle === app.puzzle && a.level === l.id), goals: GOALS.filter((g) => g.puzzle === app.puzzle && g.level === l.id)
})))
</script>
<template>
  <div class="page">
    <header class="page-head"><div><h1>Estudos</h1><p>Do primeiro giro aos métodos de competição. Todo algoritmo tem animação: pause, volte e repita quantas vezes quiser.</p></div><PuzzlePicker /></header>
    <section v-for="g in groups" :key="g.id" class="level">
      <div class="side">
        <h2>{{ g.name }}</h2>
        <p v-if="info.level === g.id" class="you">Seu nível atual</p>
        <RouterLink class="soft small prog" :to="'/metas'">{{ g.goals.filter((x) => app.goals.has(x.id)).length }} de {{ g.goals.length }} metas</RouterLink>
      </div>
      <ol>
        <li v-for="a in g.articles" :key="a.id"><RouterLink :to="`/estudos/${a.id}`">
          <span><strong>{{ a.title }}</strong><span class="soft">{{ a.summary }}</span></span><span class="soft small min">{{ a.minutes }} min</span>
        </RouterLink></li>
      </ol>
    </section>
  </div>
</template>
<style scoped>
.level { display: grid; grid-template-columns: 170px minmax(0, 1fr); gap: 28px; border-top: 1px solid var(--line); padding-top: 20px; }
.side { display: grid; gap: 6px; align-content: start; justify-items: start; }
.you { background: var(--yellow); color: var(--ink); font-size: 12.5px; font-weight: 680; border-radius: 6px; padding: 2px 9px; }
ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li a { display: flex; justify-content: space-between; gap: 20px; align-items: center; padding: 14px 18px; border-radius: 12px; background: var(--panel); border: 1px solid var(--line); text-decoration: none; }
li a:hover { border-color: var(--yellow); }
li a > span:first-child { display: grid; } li strong { font-size: 16.5px; } .min { white-space: nowrap; }
</style>
