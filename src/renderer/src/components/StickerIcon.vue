<script setup lang="ts">
/** Ícones do app: cada um é uma face 3x3 com alguns adesivos coloridos. */
defineProps<{ pattern: string; size?: number }>()
const C: Record<string, string> = { y: 'var(--yellow)', g: 'var(--green)', r: 'var(--red)', b: 'var(--blue)', o: 'var(--orange)', w: '#f4f3ee' }
</script>
<template>
  <svg :width="size ?? 26" :height="size ?? 26" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="6" fill="#0d0e11" />
    <rect v-for="(c, i) in pattern" :key="i" :x="2.6 + (i % 3) * 9.2" :y="2.6 + Math.floor(i / 3) * 9.2" width="8.4" height="8.4" rx="1.9" :fill="C[c] ?? '#3b404b'" />
  </svg>
</template>
