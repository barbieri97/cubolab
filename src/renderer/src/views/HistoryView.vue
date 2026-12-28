<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { effective, formatTime, outliers } from '@core/stats'
import type { SolveMode } from '@core/types'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import { formatDate } from '@/level'
import { useApp } from '@/stores/app'

const app = useApp()
const mode = ref<SolveMode>('physical'), order = ref<'recent' | 'fast' | 'slow'>('recent'), odd = ref(false), limit = ref(100)
const picked = ref(new Set<number>()), asking = ref(false)
const all = computed(() => app.of(app.puzzle, app.puzzle === '333' ? mode.value : 'physical'))
const flags = computed(() => outliers(all.value))
const list = computed(() => {
  const rows = all.value.map((s, i) => ({ s, n: i + 1, t: effective(s) })).filter((r) => !odd.value || flags.value.has(r.s.id))
  return order.value === 'recent' ? rows.reverse() : rows.sort((a, b) => (order.value === 'fast' ? a.t - b.t : b.t - a.t) || 0)
})
watch(() => [app.puzzle, mode.value, odd.value], () => { picked.value = new Set(); limit.value = 100 })
const chosen = computed(() => list.value.filter((r) => picked.value.has(r.s.id)).map((r) => r.s.id))
function pick(id: number): void { if (picked.value.has(id)) picked.value.delete(id); else picked.value.add(id) }
function pickAll(): void { picked.value = chosen.value.length === list.value.length ? new Set() : new Set(list.value.map((r) => r.s.id)) }
async function close(ok: boolean): Promise<void> { asking.value = false; if (ok) { await app.removeSolves(chosen.value); picked.value = new Set() } }
</script>
<template>
  <div class="page">
    <header class="page-head"><div><h1>Histórico</h1><p>Apague tempos que não valem, como um toque acidental ou uma pausa no meio. As estatísticas se ajustam na hora.</p></div><PuzzlePicker /></header>
    <div class="row">
      <select v-if="app.puzzle === '333'" v-model="mode" class="input auto" aria-label="Origem"><option value="physical">Cubo físico</option><option value="virtual">Cubo virtual</option></select>
      <select v-model="order" class="input auto" aria-label="Ordem"><option value="recent">Mais recentes</option><option value="fast">Mais rápidos</option><option value="slow">Mais lentos</option></select>
      <button class="btn" :class="{ on: odd }" :aria-pressed="odd" :disabled="!flags.size && !odd" @click="odd = !odd">Fora do padrão ({{ flags.size }})</button>
      <button class="btn danger del" :disabled="!chosen.length" @click="asking = true">Apagar selecionados ({{ chosen.length }})</button>
    </div>
    <div v-if="list.length" class="panel table">
      <table>
        <thead><tr>
          <th><input type="checkbox" :checked="chosen.length === list.length" aria-label="Selecionar todos" @change="pickAll" /></th>
          <th>Nº</th><th>Tempo</th><th>Quando</th><th>Embaralhamento</th><th><span class="sr">Ações</span></th>
        </tr></thead>
        <tbody>
          <tr v-for="{ s, n, t } in list.slice(0, limit)" :key="s.id" :class="{ sel: picked.has(s.id) }">
            <td><input type="checkbox" :checked="picked.has(s.id)" :aria-label="`Selecionar resolução ${n}`" @change="pick(s.id)" /></td>
            <td class="num soft">{{ n }}</td>
            <td><strong class="num">{{ formatTime(t, app.settings.decimals) }}</strong><span v-if="s.penalty === 'plus2'" class="soft"> +2</span>
              <span v-if="flags.has(s.id)" class="flag">{{ flags.get(s.id) === 'rapido' ? 'rápido demais?' : 'lento demais?' }}</span></td>
            <td class="num soft">{{ formatDate(s.createdAt) }}</td>
            <td class="mono scr" :title="s.scramble">{{ s.scramble }}</td>
            <td class="act">
              <button class="btn small" :class="{ on: s.penalty === 'plus2' }" @click="app.setPenalty(s.id, s.penalty === 'plus2' ? 'none' : 'plus2')">+2</button>
              <button class="btn small" :class="{ on: s.penalty === 'dnf' }" @click="app.setPenalty(s.id, s.penalty === 'dnf' ? 'none' : 'dnf')">DNF</button>
              <button class="btn small danger" @click="app.removeSolves([s.id])">Apagar</button>
            </td>
          </tr>
        </tbody>
      </table>
      <button v-if="list.length > limit" class="btn more" @click="limit += 200">Mostrar mais</button>
    </div>
    <div v-else class="panel empty"><h2>Nenhum resultado aqui</h2><p>As resoluções feitas no cronômetro aparecem nesta lista.</p><RouterLink class="btn primary" to="/">Ir ao cronômetro</RouterLink></div>
    <ConfirmDialog v-if="asking" :title="`Apagar ${chosen.length} ${chosen.length === 1 ? 'resultado' : 'resultados'}?`" text="Você pode desfazer nos segundos seguintes. Depois disso, a exclusão é definitiva." action="Apagar" @close="close" />
  </div>
</template>
<style scoped>
.auto { width: auto; background: var(--raised); height: 40px; }
.del { margin-left: auto; }
.table { padding: 0; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-size: 13px; color: var(--soft); font-weight: 600; }
th, td { padding: 9px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; }
tbody tr:last-child td { border-bottom: 0; }
tr.sel { background: var(--raised); }
td strong { font-size: 17px; }
.scr { max-width: 0; width: 45%; overflow: hidden; text-overflow: ellipsis; font-size: 13px; color: var(--soft); }
.flag { margin-left: 9px; font-size: 12px; font-weight: 650; color: var(--accent-text); }
.act { display: flex; gap: 5px; }
input[type='checkbox'] { width: 17px; height: 17px; accent-color: var(--yellow); vertical-align: middle; }
.more { margin: 14px; }
</style>
