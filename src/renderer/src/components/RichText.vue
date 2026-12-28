<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ text: string }>()
/** **negrito** e `movimentos`; o texto vem do próprio app e é renderizado sem v-html. */
const parts = computed(() => props.text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).filter(Boolean).map((s) => (s.startsWith('**') ? { k: 'b', v: s.slice(2, -2) } : s.startsWith('`') ? { k: 'c', v: s.slice(1, -1) } : { k: 't', v: s })))
</script>
<template><template v-for="(x, i) in parts" :key="i"><strong v-if="x.k === 'b'">{{ x.v }}</strong><code v-else-if="x.k === 'c'">{{ x.v }}</code><template v-else>{{ x.v }}</template></template></template>
<style scoped>code { font: 600 0.92em var(--mono); background: var(--raised); border-radius: 5px; padding: 1px 6px; white-space: nowrap; }</style>
