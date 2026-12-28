import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'timer', component: () => import('./views/TimerView.vue') },
    { path: '/embaralhador', name: 'scrambler', component: () => import('./views/ScramblerView.vue') },
    { path: '/estudos', name: 'study', component: () => import('./views/StudyView.vue') },
    { path: '/estudos/:id', name: 'article', component: () => import('./views/ArticleView.vue') },
    { path: '/metas', name: 'goals', component: () => import('./views/GoalsView.vue') },
    { path: '/desempenho', name: 'performance', component: () => import('./views/PerformanceView.vue') },
    { path: '/historico', name: 'history', component: () => import('./views/HistoryView.vue') },
    { path: '/cubo', name: 'virtual', component: () => import('./views/VirtualView.vue') },
    { path: '/arte', name: 'art', component: () => import('./views/ArtView.vue') },
    { path: '/conta', name: 'account', component: () => import('./views/AccountView.vue') },
    { path: '/:rest(.*)', redirect: '/' }
  ]
})
