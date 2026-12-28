<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { Alg } from '@content/algs'
import { describeF2L, maskFor, type MaskName } from '@core/masks'
import { caseState, getPuzzle } from '@core/puzzle'
import type { PuzzleId } from '@core/types'
import AlgPlayer from './AlgPlayer.vue'
import CubeView from './CubeView.vue'
import LayerDiagram from './LayerDiagram.vue'

const props = defineProps<{ puzzle: PuzzleId; cases: Alg[]; variant: 'oll' | 'pll' | '3d'; mask?: MaskName; describe?: 'f2l' }>()
const list = computed(() => props.cases.map((c) => { const start = caseState(getPuzzle(props.puzzle), c.alg); return { ...c, start, note: props.describe ? describeF2L(start) : c.note } }))
const mask = computed(() => maskFor(props.puzzle, props.mask))
const open = ref<(typeof list.value)[number] | null>(null), dialog = ref<HTMLDialogElement>()
async function show(c: (typeof list.value)[number]): Promise<void> { open.value = c; await nextTick(); dialog.value?.showModal() }
</script>
<template>
  <div class="grid" :class="variant">
    <button v-for="c in list" :key="c.name" type="button" class="case" @click="show(c)">
      <span class="pic" aria-hidden="true"><CubeView v-if="variant === '3d'" :puzzle="puzzle" :state="c.start" :mask="mask" :orbit="false" :label="c.name" /><LayerDiagram v-else :puzzle="puzzle" :state="c.start" :mode="variant" /></span>
      <span class="txt"><strong>{{ c.name }}</strong><span class="mono">{{ c.alg }}</span><span v-if="c.note" class="soft small">{{ c.note }}</span></span>
    </button>
  </div>
  <dialog v-if="open" ref="dialog" aria-labelledby="case-title" @close="open = null" @click.self="dialog?.close()">
    <div class="box">
      <header><h2 id="case-title">{{ open.name }}</h2><button class="btn small" @click="dialog?.close()">Fechar</button></header>
      <p v-if="open.note" class="soft">{{ open.note }}</p>
      <AlgPlayer :puzzle="puzzle" :start="open.start" :alg="open.alg" :mask="mask" :height="330" big />
    </div>
  </dialog>
</template>
<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(255px, 1fr)); gap: 10px; }
.case { display: grid; grid-template-columns: 92px 1fr; gap: 14px; align-items: center; text-align: left; padding: 11px; border-radius: 12px; border: 1px solid var(--line); background: var(--panel); }
.case:hover { border-color: var(--yellow); }
.pic { display: block; pointer-events: none; }
.\33 d .pic { height: 104px; }
.txt { display: grid; gap: 3px; min-width: 0; line-height: 1.4; }
.txt .mono { font-size: 13px; font-weight: 550; }
dialog { background: var(--panel); color: var(--text); border: 1px solid var(--line); border-radius: 16px; padding: 0; width: min(600px, 92vw); }
dialog::backdrop { background: #000b; }
.box { padding: 22px; display: grid; gap: 12px; }
header { display: flex; justify-content: space-between; align-items: center; }
</style>
