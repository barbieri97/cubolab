<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import StickerIcon from './components/StickerIcon.vue'
import UpdateNotice from './components/UpdateNotice.vue'
import { useApp } from './stores/app'
import LoginView from './views/LoginView.vue'

const app = useApp()
const router = useRouter()
onMounted(app.init)
const NAV = [
  { to: '/', name: 'Cronômetro', icon: '.y.yy..y.' },
  { to: '/embaralhador', name: 'Embaralhador', icon: 'rgbyworgb' },
  { to: '/estudos', name: 'Estudos', icon: 'bbb...bbb' },
  { to: '/metas', name: 'Metas e nível', icon: '..g.g.g..' },
  { to: '/desempenho', name: 'Desempenho', icon: '..r.rrrrr' },
  { to: '/historico', name: 'Histórico', icon: 'w..w..w..' },
  { to: '/cubo', name: 'Cubo virtual', icon: 'ooooooooo' },
  { to: '/arte', name: 'Criar arte', icon: 'yyyyryyyy' }
]
async function logout(): Promise<void> { await app.logout(); await router.push('/') }
</script>
<template>
  <template v-if="app.ready">
    <LoginView v-if="!app.user" />
    <div v-else class="shell" :class="{ focus: app.focus }">
      <nav class="side" aria-label="Principal" :inert="app.focus">
        <div class="brand"><StickerIcon pattern="yyyy.ygrb" :size="34" /><span>CuboLab</span></div>
        <RouterLink v-for="n in NAV" :key="n.to" :to="n.to" class="item" :class="{ active: n.to === '/' ? $route.path === '/' : $route.path.startsWith(n.to) }">
          <StickerIcon :pattern="n.icon" /><span>{{ n.name }}</span>
        </RouterLink>
        <div class="foot">
          <UpdateNotice />
          <RouterLink to="/conta" class="account" :class="{ active: $route.path === '/conta' }"><strong>{{ app.user.name }}</strong><span class="soft small">Conta e ajustes</span></RouterLink>
          <button class="btn small" @click="logout">Sair</button>
        </div>
      </nav>
      <main><RouterView :key="app.user.name" /></main>
    </div>
  </template>
  <div class="toasts" aria-live="polite">
    <div v-for="t in app.toasts" :key="t.id" class="toast">
      <span>{{ t.text }}</span>
      <button v-if="t.action" class="link" @click="t.action.run(); app.dismiss(t.id)">{{ t.action.label }}</button>
    </div>
  </div>
</template>
<style scoped>
.shell { display: grid; grid-template-columns: 216px minmax(0, 1fr); height: 100%; }
.side { background: var(--panel); border-right: 1px solid var(--line); padding: 18px 12px; display: flex; flex-direction: column; gap: 3px; overflow-y: auto; transition: opacity 0.2s; }
.focus .side { opacity: 0; }
.brand { display: flex; align-items: center; gap: 11px; font-size: 21px; font-weight: 800; font-stretch: 116%; letter-spacing: -0.02em; padding: 2px 8px 18px; }
.item { display: flex; align-items: center; gap: 12px; padding: 8px 9px; border-radius: 9px; text-decoration: none; font-weight: 580; color: var(--soft); }
.item:hover { color: var(--text); background: var(--raised); }
.item.active { color: var(--text); background: var(--raised); box-shadow: inset 3px 0 0 var(--yellow); }
.foot { margin-top: auto; display: grid; gap: 10px; padding-top: 16px; }
.account { display: grid; text-decoration: none; padding: 8px 10px; border-radius: 9px; line-height: 1.35; overflow-wrap: anywhere; }
.account:hover, .account.active { background: var(--raised); }
main { overflow-y: auto; min-width: 0; }
.toasts { position: fixed; bottom: 22px; left: calc(50% + 108px); transform: translateX(-50%); display: grid; justify-items: center; gap: 8px; z-index: 50; }
.toast { display: flex; gap: 18px; padding: 13px 17px; border-radius: 10px; background: #0d0e11; color: #f1f2f4; border: 1px solid #333843; box-shadow: 0 8px 26px #0005; }
.toast .link { color: #f1f2f4; }
@media (max-height: 720px) { .item { padding-block: 5px; } }
</style>
