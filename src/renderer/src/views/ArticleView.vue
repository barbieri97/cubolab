<script setup lang="ts">
import { computed, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ARTICLES, GOALS, type Block } from '@content/index'
import { levelName, puzzleName } from '@core/types'
import CaseGrid from '@/components/CaseGrid.vue'
import DemoBlock from '@/components/DemoBlock.vue'
import GoalItem from '@/components/GoalItem.vue'
import RichText from '@/components/RichText.vue'
import { useApp } from '@/stores/app'

const route = useRoute(), app = useApp()
const article = computed(() => ARTICLES.find((a) => a.id === route.params.id))
const series = computed(() => ARTICLES.filter((a) => a.puzzle === article.value?.puzzle))
const next = computed(() => series.value[series.value.indexOf(article.value!) + 1])
const goals = computed(() => GOALS.filter((g) => g.article === article.value?.id))
type Demo = Extract<Block, { t: 'demo' }>
/** Demonstrações seguidas ficam lado a lado. */
const sections = computed(() => (article.value?.blocks ?? []).reduce<(Exclude<Block, Demo> | { t: 'demos'; items: Demo[] })[]>((acc, b) => {
  const last = acc.at(-1)
  if (b.t !== 'demo') acc.push(b)
  else if (last?.t === 'demos') last.items.push(b)
  else acc.push({ t: 'demos', items: [b] })
  return acc
}, []))
watch(() => route.params.id, async () => { if (article.value) app.puzzle = article.value.puzzle; await nextTick(); document.querySelector('main')?.scrollTo(0, 0) }, { immediate: true })
const LABEL = { tip: 'Dica', warn: 'Cuidado', practice: 'Treine agora' } as const
const open = (url: string): Promise<void> => window.cubolab.openExternal(url)
</script>
<template>
  <article v-if="article" :key="article.id" class="page">
    <header>
      <RouterLink class="link" to="/estudos">Todos os estudos</RouterLink>
      <h1>{{ article.title }}</h1>
      <p class="soft">{{ puzzleName(article.puzzle) }}, {{ levelName(article.level).toLowerCase() }}. Leitura de {{ article.minutes }} minutos.</p>
    </header>
    <template v-for="(b, i) in sections" :key="i">
      <h2 v-if="b.t === 'h'" class="text">{{ b.text }}</h2>
      <p v-else-if="b.t === 'p'" class="text"><RichText :text="b.text" /></p>
      <aside v-else-if="b.t === 'tip' || b.t === 'warn' || b.t === 'practice'" class="text note" :class="b.t"><strong>{{ LABEL[b.t] }}</strong><p><RichText :text="b.text" /></p></aside>
      <ol v-else-if="b.t === 'steps'" class="text"><li v-for="x in b.items" :key="x"><RichText :text="x" /></li></ol>
      <ul v-else-if="b.t === 'list'" class="text"><li v-for="x in b.items" :key="x"><RichText :text="x" /></li></ul>
      <div v-else-if="b.t === 'table'" class="text"><table><thead><tr><th v-for="x in b.head" :key="x">{{ x }}</th></tr></thead><tbody><tr v-for="r in b.rows" :key="r.join()"><td v-for="(x, j) in r" :key="j">{{ x }}</td></tr></tbody></table></div>
      <div v-else-if="b.t === 'demos'" class="demos" :class="{ one: b.items.length === 1 }"><DemoBlock v-for="d in b.items" :key="d.title" :puzzle="article.puzzle" :title="d.title" :text="d.text" :alg="d.alg" :from="d.from" :mask="d.mask" /></div>
      <CaseGrid v-else-if="b.t === 'cases'" :puzzle="article.puzzle" :cases="b.cases" :variant="b.style" :mask="b.mask" :describe="b.describe" />
    </template>
    <section v-if="goals.length" class="panel text"><h2>Já consegue?</h2><GoalItem v-for="g in goals" :key="g.id" :goal="g" /></section>
    <footer class="text">
      <p class="soft">Para se aprofundar: <template v-for="(l, i) in article.links" :key="l.url">{{ i ? ', ' : '' }}<button class="link" @click="open(l.url)">{{ l.name }}</button></template>.</p>
      <RouterLink v-if="next" class="btn primary" :to="`/estudos/${next.id}`">Próximo: {{ next.title }}</RouterLink>
    </footer>
  </article>
  <div v-else class="page"><p>Artigo não encontrado. <RouterLink class="link" to="/estudos">Ver todos os estudos</RouterLink></p></div>
</template>
<style scoped>
.page { gap: 18px; }
header { display: grid; gap: 10px; justify-items: start; margin-bottom: 6px; } h1 { font-size: 36px; }
.text { max-width: 74ch; font-size: 16.5px; line-height: 1.62; }
h2.text { font-size: 23px; margin-top: 16px; line-height: 1.25; }
ol, ul { margin: 0; padding-left: 24px; display: grid; gap: 7px; } li::marker { font-weight: 700; color: var(--accent-text); }
.note { padding: 14px 18px; border-radius: 12px; background: var(--panel); border: 1px solid var(--line); }
.note.warn > strong { color: var(--bad); } .note.tip > strong { color: var(--good); }
.note.practice { background: var(--yellow); color: var(--ink); border-color: var(--yellow); } .note.practice :deep(code) { background: #15171c1f; }
.demos { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 12px; } .demos.one { max-width: 560px; }
table { border-collapse: collapse; width: 100%; font-size: 15px; } th, td { text-align: left; padding: 9px 14px 9px 0; border-bottom: 1px solid var(--line); vertical-align: top; } th { color: var(--soft); font-weight: 600; }
section.text h2 { margin-bottom: 8px; }
footer { display: grid; gap: 18px; justify-items: start; font-size: 15px !important; margin-top: 10px; }
</style>
