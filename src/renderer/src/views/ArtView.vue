<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { effective, formatTime } from '@core/stats'
import { PUZZLES, type Solve } from '@core/types'
import { ART_SIZES, ART_THEMES, drawArt, type ArtTheme } from '@/art'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import { formatDate } from '@/level'
import { useApp } from '@/stores/app'

const app = useApp(), route = useRoute()
const canvas = ref<HTMLCanvasElement>()
const format = ref<keyof typeof ART_SIZES>('feed'), theme = ref<ArtTheme>('amarelo'), evolution = ref(true), id = ref<number | null>(null)
const wanted = app.solves.find((s) => s.id === Number(route.query.id) && s.mode === 'physical')
if (wanted) { app.puzzle = wanted.puzzle; id.value = wanted.id }
const valid = computed(() => app.current.filter((s) => Number.isFinite(effective(s))))
const record = computed(() => valid.value.reduce<Solve | null>((a, s) => (!a || effective(s) < effective(a) ? s : a), null))
const solve = computed(() => valid.value.find((s) => s.id === id.value) ?? valid.value.at(-1) ?? null)
const list = computed(() => { const r = valid.value.slice(-60).reverse(); return solve.value && !r.includes(solve.value) ? [solve.value, ...r] : r })

const drawn = ref(false)
async function render(): Promise<void> {
  await nextTick()
  if (!canvas.value || !solve.value) return
  drawArt(canvas.value, { solve: solve.value, solves: app.current, user: app.user!.name, format: format.value, theme: theme.value, evolution: evolution.value })
  drawn.value = true
}
onMounted(async () => { await document.fonts.load('800 40px "Archivo Variable"'); await render() })
watch([solve, format, theme, evolution], render)
// toDataURL, e não toBlob: em testes repetidos, o toBlob às vezes nunca chamava o retorno.
function png(): Uint8Array {
  return Uint8Array.from(atob(canvas.value!.toDataURL('image/png').split(',')[1]), (c) => c.charCodeAt(0))
}
async function save(): Promise<void> {
  const name = PUZZLES.find((p) => p.id === app.puzzle)!.short.normalize('NFD').replace(/[^\w]/g, '').toLowerCase()
  try { if (await window.cubolab.image.save(png(), `cubolab-${name}-${formatTime(effective(solve.value!)).replace(/\D/g, '-')}.png`)) app.toast('Imagem salva.') } catch { app.toast('Não foi possível salvar a imagem nesse local.') }
}
async function copy(): Promise<void> { try { await window.cubolab.image.copy(png()); app.toast('Imagem copiada. É só colar.') } catch { app.toast('Não foi possível copiar a imagem.') } }
</script>
<template>
  <div class="page">
    <header class="page-head"><div><h1>Criar arte</h1><p>Uma imagem pronta para o Instagram, com o embaralhamento que você resolveu e a sua evolução.</p></div><PuzzlePicker /></header>
    <div v-if="solve" class="grid">
      <div class="preview"><canvas ref="canvas" role="img" :aria-label="`Arte com o tempo ${formatTime(effective(solve))}`" /></div>
      <div class="opts">
        <div class="field"><label for="s">Resolução</label>
          <select id="s" :value="solve.id" @change="id = Number(($event.target as HTMLSelectElement).value)"><option v-for="s in list" :key="s.id" :value="s.id">{{ formatTime(effective(s)) }} em {{ formatDate(s.createdAt) }}</option></select>
        </div>
        <button v-if="record && record.id !== solve.id" class="link" @click="id = record.id">Usar meu recorde ({{ formatTime(effective(record)) }})</button>
        <fieldset><legend>Formato</legend><button v-for="(f, k) in ART_SIZES" :key="k" class="btn" :class="{ on: format === k }" :aria-pressed="format === k" @click="format = k">{{ f.name }}</button></fieldset>
        <fieldset><legend>Cores</legend><button v-for="(t, k) in ART_THEMES" :key="k" class="btn" :class="{ on: theme === k }" :aria-pressed="theme === k" @click="theme = k"><i :style="{ background: t.bg }" />{{ t.name }}</button></fieldset>
        <label class="check"><input v-model="evolution" type="checkbox" /> Mostrar gráfico de evolução</label>
        <p v-if="evolution && valid.length < 12" class="soft small">O gráfico aparece a partir de 12 resoluções.</p>
        <div class="row"><button class="btn primary" :disabled="!drawn" @click="save">Salvar imagem</button><button class="btn" :disabled="!drawn" @click="copy">Copiar</button></div>
        <p class="soft small">O CuboLab não publica nada por você: salve a imagem e poste pelo Instagram.</p>
      </div>
    </div>
    <div v-else class="panel empty"><h2>Falta um tempo para mostrar</h2><p>Faça uma resolução deste cubo no cronômetro e volte para criar a arte.</p><RouterLink class="btn primary" to="/">Ir ao cronômetro</RouterLink></div>
  </div>
</template>
<style scoped>
.grid { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 36px; align-items: start; }
.preview { display: grid; justify-content: center; }
canvas { max-width: 100%; height: min(74vh, 720px); border-radius: 10px; box-shadow: 0 12px 40px #0006; }
.opts { display: grid; gap: 18px; justify-items: start; } .opts .field { width: 100%; }
fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 8px; } legend { font-weight: 600; font-size: 14px; margin-bottom: 6px; }
i { width: 16px; height: 16px; border-radius: 4px; border: 1px solid #0004; }
.check { display: flex; gap: 9px; align-items: center; } .check input { width: 17px; height: 17px; accent-color: var(--yellow); }
</style>
