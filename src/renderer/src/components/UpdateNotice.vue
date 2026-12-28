<script setup lang="ts">
import { useApp } from '@/stores/app'
const app = useApp()
const api = window.cubolab.updates
</script>
<template>
  <aside v-if="app.update.status === 'available' || app.update.status === 'downloading' || app.update.status === 'ready'" class="update" role="status">
    <template v-if="app.update.status === 'available'">
      <strong>Versão {{ app.update.version }} disponível</strong>
      <button class="btn primary small" @click="api.download()">{{ app.update.manual ? 'Abrir download' : 'Baixar atualização' }}</button>
    </template>
    <template v-else-if="app.update.status === 'downloading'">
      <strong>Baixando {{ app.update.version }}: {{ app.update.percent }}%</strong>
      <progress :value="app.update.percent" max="100" />
    </template>
    <template v-else>
      <strong>Versão {{ app.update.version }} pronta</strong>
      <button class="btn primary small" @click="api.install()">Reiniciar e atualizar</button>
    </template>
  </aside>
</template>
<style scoped>
.update { display: grid; gap: 8px; padding: 12px; border-radius: 11px; background: var(--raised); border: 1px solid var(--yellow); font-size: 13px; }
progress { width: 100%; accent-color: var(--yellow); }
</style>
