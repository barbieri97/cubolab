<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Partial3D } from '@core/draw'
import { applyTurn, getPuzzle, solvedState } from '@core/puzzle'
import CubeView from '@/components/CubeView.vue'
import StickerIcon from '@/components/StickerIcon.vue'
import { useApp } from '@/stores/app'

const app = useApp()
const names = ref<string[]>([])
const mode = ref<'login' | 'register'>('login')
const name = ref(''), password = ref(''), confirm = ref(''), error = ref(''), busy = ref(false), show = ref(false)
const nameInput = ref<HTMLInputElement>(), passInput = ref<HTMLInputElement>()
const creating = computed(() => mode.value === 'register')

onMounted(async () => {
  names.value = await window.cubolab.auth.names()
  if (!names.value.length) mode.value = 'register'
  await nextTick(); nameInput.value?.focus()
  void loop()
})
function swap(): void { mode.value = creating.value ? 'login' : 'register'; error.value = ''; password.value = confirm.value = ''; void nextTick(() => nameInput.value?.focus()) }
function choose(n: string): void { name.value = n; passInput.value?.focus() }
async function submit(): Promise<void> {
  error.value = ''
  if (creating.value && password.value !== confirm.value) { error.value = 'As senhas não são iguais.'; return }
  busy.value = true
  const r = creating.value ? await window.cubolab.auth.register(name.value, password.value) : await window.cubolab.auth.login(name.value, password.value)
  busy.value = false
  if (r.ok) await app.load(r.value)
  else error.value = r.error
}

// Cubo decorativo: embaralha e desfaz o mesmo caminho, parado se a pessoa prefere menos movimento.
const cube = getPuzzle('333')
const state = ref(solvedState(cube))
const moving = ref<Partial3D | null>(null)
let alive = true
onBeforeUnmount(() => { alive = false })
async function loop(): Promise<void> {
  const path = ['R', "U'", 'F', 'R2', "B'", 'U', 'L', "D'"]
  const back = [...path].reverse().map((t) => (t.endsWith('2') ? t : t.endsWith("'") ? t[0] : `${t}'`))
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { for (const t of path) state.value = applyTurn(cube, state.value, cube.turn(t)); return }
  while (alive) for (const t of [...path, ...back]) {
    const turn = cube.turn(t), t0 = performance.now()
    await new Promise<void>((done) => {
      const step = (now: number): void => {
        const k = Math.min(1, Math.max(0, (now - t0) / 650))
        if (k < 1 && alive) { moving.value = { turn, progress: k * k * (3 - 2 * k) }; requestAnimationFrame(step) } else done()
      }
      requestAnimationFrame(step)
    })
    moving.value = null
    state.value = applyTurn(cube, state.value, turn)
    await new Promise((r) => setTimeout(r, 380))
    if (!alive) return
  }
}
</script>
<template>
  <div class="login">
    <section class="form">
      <div class="brand"><StickerIcon pattern="yyyy.ygrb" :size="42" /><span>CuboLab</span></div>
      <form @submit.prevent="submit">
        <h1>{{ creating ? 'Crie sua conta' : 'Entre para treinar' }}</h1>
        <p class="soft">{{ creating ? 'Seus tempos, metas e estatísticas ficam só neste computador.' : 'Cada pessoa tem os próprios tempos e metas.' }}</p>
        <div v-if="!creating && names.length" class="row names" aria-label="Contas neste computador">
          <button v-for="n in names.slice(0, 6)" :key="n" type="button" class="btn small" :class="{ on: name === n }" @click="choose(n)">{{ n }}</button>
        </div>
        <div class="field"><label for="name">Usuário</label><input id="name" ref="nameInput" v-model="name" autocomplete="username" maxlength="24" required /></div>
        <div class="field"><label for="pass">Senha</label><input id="pass" ref="passInput" v-model="password" :type="show ? 'text' : 'password'" :autocomplete="creating ? 'new-password' : 'current-password'" required /></div>
        <div v-if="creating" class="field"><label for="confirm">Repita a senha</label><input id="confirm" v-model="confirm" :type="show ? 'text' : 'password'" autocomplete="new-password" required /></div>
        <label class="show"><input v-model="show" type="checkbox" /> Mostrar senha</label>
        <p v-if="creating" class="warn"><strong>Anote sua senha.</strong> Não há como recuperá-la: sem ela, você perde o acesso ao seu histórico.</p>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button class="btn primary" :disabled="busy">{{ busy ? 'Aguarde…' : creating ? 'Criar conta' : 'Entrar' }}</button>
        <p class="soft">{{ creating ? 'Já tem conta?' : 'Primeira vez aqui?' }} <button type="button" class="link" @click="swap">{{ creating ? 'Entrar' : 'Criar conta' }}</button></p>
      </form>
    </section>
    <section class="show-cube"><CubeView puzzle="333" :state="state" :moving="moving" label="Cubo mágico girando" /></section>
  </div>
</template>
<style scoped>
.login { display: grid; grid-template-columns: minmax(400px, 5fr) 7fr; height: 100%; }
.form { padding: 36px 52px; display: flex; flex-direction: column; overflow-y: auto; background: var(--panel); }
.brand { display: flex; align-items: center; gap: 13px; font-size: 25px; font-weight: 800; font-stretch: 116%; letter-spacing: -0.02em; }
form { display: grid; gap: 15px; margin: auto 0; padding: 28px 0; max-width: 380px; width: 100%; }
h1 { font-size: 34px; }
.show { display: flex; gap: 8px; align-items: center; font-size: 14px; color: var(--soft); }
.show input { accent-color: var(--yellow); width: 16px; height: 16px; }
.warn { padding: 11px 13px; border-radius: 9px; background: #ffd21f22; border: 1px solid #ffd21f77; font-size: 14px; }
.show-cube { min-width: 0; padding: 4vh 2vw; }
</style>
