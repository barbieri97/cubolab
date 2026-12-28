<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useApp } from '@/stores/app'
const app = useApp()
const version = ref(''), current = ref(''), next = ref(''), confirm = ref(''), error = ref(''), busy = ref(false)
onMounted(async () => { version.value = await window.cubolab.updates.version() })
async function change(): Promise<void> {
  error.value = ''
  if (next.value !== confirm.value) { error.value = 'As senhas novas não são iguais.'; return }
  busy.value = true
  const r = await window.cubolab.auth.changePassword(current.value, next.value)
  busy.value = false
  if (r.ok) { current.value = next.value = confirm.value = ''; app.toast('Senha alterada.') } else error.value = r.error
}
const updateText = computed(() => {
  const u = app.update
  switch (u.status) {
    case 'checking': return 'Verificando…'
    case 'current': return 'Você está com a versão mais recente.'
    case 'available': return `A versão ${u.version} está disponível.`
    case 'downloading': return `Baixando a versão ${u.version}: ${u.percent}%.`
    case 'ready': return `A versão ${u.version} está pronta para instalar.`
    case 'error': return u.message
    case 'dev': return 'Disponível apenas no app instalado.'
    default: return 'O app verifica ao abrir e a cada 4 horas.'
  }
})
const updates = window.cubolab.updates
const open = (url: string): Promise<void> => window.cubolab.openExternal(url)
</script>
<template>
  <div class="page">
    <header class="page-head"><h1>Conta e ajustes</h1></header>
    <div class="cols">
      <section class="panel box">
        <h2>Cronômetro e aparência</h2>
        <label><input type="checkbox" :checked="app.settings.inspection" @change="app.saveSettings({ inspection: !app.settings.inspection })" /> Inspeção de 15 segundos antes de cada resolução</label>
        <label><input type="checkbox" :checked="app.settings.hideTime" @change="app.saveSettings({ hideTime: !app.settings.hideTime })" /> Esconder o tempo enquanto resolvo</label>
        <label><input type="checkbox" :checked="app.settings.decimals === 3" @change="app.saveSettings({ decimals: app.settings.decimals === 3 ? 2 : 3 })" /> Mostrar milésimos</label>
        <label><input type="checkbox" :checked="app.settings.theme === 'light'" @change="app.saveSettings({ theme: app.settings.theme === 'light' ? 'dark' : 'light' })" /> Tema claro</label>
      </section>
      <section class="panel box">
        <h2>Atualizações</h2>
        <p>CuboLab {{ version }}</p><p class="soft" role="status">{{ updateText }}</p>
        <div class="row">
          <button v-if="app.update.status === 'available'" class="btn primary" @click="updates.download()">{{ app.update.manual ? 'Abrir download' : 'Baixar atualização' }}</button>
          <button v-else-if="app.update.status === 'ready'" class="btn primary" @click="updates.install()">Reiniciar e atualizar</button>
          <button v-else class="btn" :disabled="['checking', 'downloading', 'dev'].includes(app.update.status)" @click="updates.check()">Verificar agora</button>
          <button class="btn" @click="open('https://github.com/barbieri97/cubolab/releases')">Ver novidades</button>
        </div>
      </section>
      <form class="panel box" @submit.prevent="change">
        <h2>Trocar senha</h2>
        <div class="field"><label for="c">Senha atual</label><input id="c" v-model="current" type="password" autocomplete="current-password" required /></div>
        <div class="field"><label for="n">Nova senha</label><input id="n" v-model="next" type="password" autocomplete="new-password" required /></div>
        <div class="field"><label for="r">Repita a nova senha</label><input id="r" v-model="confirm" type="password" autocomplete="new-password" required /></div>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn" :disabled="busy">Trocar senha</button>
      </form>
      <section class="panel box">
        <h2>Seus dados</h2>
        <p class="soft">Tudo fica neste computador, separado por usuário dentro do app. O arquivo do banco não é criptografado: quem tiver acesso ao seu computador pode abri-lo por fora.</p>
        <p class="soft">Os embaralhamentos usam o cubing.js (MPL-2.0).</p>
        <button class="link" @click="open('https://github.com/barbieri97/cubolab')">Código do CuboLab no GitHub</button>
      </section>
    </div>
  </div>
</template>
<style scoped>
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
.box { display: grid; gap: 13px; justify-items: start; }
.box > label { display: flex; gap: 10px; align-items: center; }
.box input[type='checkbox'] { width: 18px; height: 18px; accent-color: var(--yellow); flex: none; }
</style>
