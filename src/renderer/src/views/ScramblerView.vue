<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { applyAlg, getPuzzle, solvedState, tokenize } from '@core/puzzle'
import AlgPlayer from '@/components/AlgPlayer.vue'
import CubeView from '@/components/CubeView.vue'
import NetView from '@/components/NetView.vue'
import PuzzlePicker from '@/components/PuzzlePicker.vue'
import { nextScramble } from '@/scrambler'
import { useApp } from '@/stores/app'

const app = useApp()
const scramble = ref(''), shown = ref(app.puzzle), busy = ref(false)
const start = computed(() => solvedState(getPuzzle(shown.value)))
const end = computed(() => applyAlg(getPuzzle(shown.value), start.value, scramble.value))
let request = 0
async function make(): Promise<void> {
  const id = ++request, p = app.puzzle
  busy.value = true
  const s = await nextScramble(p)
  if (id !== request) return
  shown.value = p; scramble.value = s; busy.value = false
}
onMounted(make)
watch(() => app.puzzle, make)
async function copy(): Promise<void> { await navigator.clipboard.writeText(scramble.value).then(() => app.toast('Sequência copiada.'), () => app.toast('Não foi possível copiar.')) }
</script>
<template>
  <div class="page">
    <header class="page-head"><div><h1>Embaralhador</h1><p>Comece com o cubo montado, siga os movimentos e confira o resultado no desenho.</p></div><PuzzlePicker /></header>
    <div class="row">
      <button class="btn primary" :disabled="busy" @click="make">{{ busy ? 'Calculando…' : 'Novo embaralhamento' }}</button>
      <button class="btn" :disabled="!scramble" @click="copy">Copiar sequência</button>
      <span v-if="scramble" class="soft">{{ tokenize(scramble).length }} movimentos</span>
    </div>
    <div v-if="scramble" class="grid" :aria-busy="busy">
      <section class="panel">
        <h2>Passo a passo</h2>
        <p class="soft hold">{{ shown === 'pyra' ? 'Segure com o amarelo embaixo e o verde na sua frente.' : 'Segure com o branco em cima e o verde na sua frente.' }}</p>
        <AlgPlayer :puzzle="shown" :start="start" :alg="scramble" :height="330" big />
      </section>
      <section class="panel result">
        <h2>Como deve ficar</h2>
        <div class="final"><CubeView :puzzle="shown" :state="end" label="Resultado final em 3D" /></div>
        <NetView :puzzle="shown" :state="end" />
        <p class="soft small">Arraste o cubo para ver os outros lados.</p>
      </section>
    </div>
    <p v-else class="panel soft">Preparando o primeiro embaralhamento…</p>
  </div>
</template>
<style scoped>
.grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(260px, 1fr); gap: 20px; align-items: start; }
.hold { margin: 4px 0 8px; }
.result { display: grid; gap: 12px; }
.final { height: 230px; }
</style>
