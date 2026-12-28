<script setup lang="ts">
import { onMounted, ref } from 'vue'
defineProps<{ title: string; text: string; action: string }>()
const emit = defineEmits<{ close: [ok: boolean] }>()
const el = ref<HTMLDialogElement>()
onMounted(() => el.value?.showModal())
</script>
<template>
  <dialog ref="el" role="dialog" aria-labelledby="dlg" @cancel.prevent="emit('close', false)">
    <h2 id="dlg">{{ title }}</h2><p class="soft">{{ text }}</p>
    <div class="row"><button class="btn" autofocus @click="emit('close', false)">Cancelar</button><button class="btn danger" @click="emit('close', true)">{{ action }}</button></div>
  </dialog>
</template>
<style scoped>
dialog { background: var(--panel); color: var(--text); border: 1px solid var(--line); border-radius: 14px; padding: 24px; max-width: 420px; }
dialog::backdrop { background: #000a; }
p { margin: 8px 0 20px; } .row { justify-content: flex-end; }
</style>
