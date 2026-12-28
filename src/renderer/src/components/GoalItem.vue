<script setup lang="ts">
import type { Goal } from '@content/index'
import { useApp } from '@/stores/app'
defineProps<{ goal: Goal; link?: boolean }>()
const app = useApp()
</script>
<template>
  <div class="goal" :class="{ done: app.goals.has(goal.id) }">
    <label><input type="checkbox" :checked="app.goals.has(goal.id)" @change="app.toggleGoal(goal.id)" /><span>{{ goal.text }}</span></label>
    <RouterLink v-if="link && goal.article" class="link small" :to="`/estudos/${goal.article}`">Estudar</RouterLink>
  </div>
</template>
<style scoped>
.goal { display: flex; justify-content: space-between; align-items: center; gap: 14px; }
label { display: flex; gap: 12px; align-items: center; padding: 7px 0; font-size: 15.5px; cursor: pointer; }
input { appearance: none; width: 24px; height: 24px; margin: 0; border-radius: 6px; background: var(--raised); border: 2px solid var(--line); flex: none; cursor: pointer; display: grid; place-items: center; }
input:checked { background: var(--green); border-color: var(--green); }
input:checked::after { content: ''; width: 6px; height: 12px; border: solid #fff; border-width: 0 3px 3px 0; transform: translateY(-1.5px) rotate(45deg); }
.done span { color: var(--soft); }
</style>
