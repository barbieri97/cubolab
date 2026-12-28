import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { DEFAULT_SETTINGS, PUZZLES, type NewSolve, type Penalty, type PuzzleId, type Settings, type Solve, type SolveMode, type UpdateState, type User } from '@core/types'

interface Toast { id: number; text: string; action?: { label: string; run: () => void } }

export const useApp = defineStore('app', () => {
  const api = window.cubolab
  const ready = ref(false)
  const user = ref<User | null>(null)
  const settings = ref<Settings>({ ...DEFAULT_SETTINGS })
  const solves = ref<Solve[]>([])
  const goals = ref(new Set<string>())
  const update = ref<UpdateState>({ status: 'idle' })
  const toasts = ref<Toast[]>([])
  const focus = ref(false)

  const stored = localStorage.getItem('puzzle') as PuzzleId
  const puzzle = ref<PuzzleId>(PUZZLES.some((p) => p.id === stored) ? stored : '333')
  watch(puzzle, (p) => localStorage.setItem('puzzle', p))
  watch(() => settings.value.theme, (t) => { document.documentElement.dataset.theme = t }, { immediate: true })

  const of = (p: PuzzleId, mode: SolveMode = 'physical'): Solve[] => solves.value.filter((s) => s.puzzle === p && s.mode === mode)
  const current = computed(() => of(puzzle.value))

  async function load(u: User | null): Promise<void> {
    user.value = u
    if (!u) { solves.value = []; goals.value = new Set(); settings.value = { ...DEFAULT_SETTINGS }; toasts.value = []; return }
    const [s, g, cfg] = await Promise.all([api.solves.list(), api.goals.list(), api.settings.get()])
    solves.value = s; goals.value = new Set(g); settings.value = cfg
  }
  async function init(): Promise<void> {
    api.updates.onChange((s) => { update.value = s })
    update.value = await api.updates.state()
    await load(await api.auth.current())
    ready.value = true
  }
  async function logout(): Promise<void> { await api.auth.logout(); await load(null) }
  async function saveSettings(patch: Partial<Settings>): Promise<void> {
    settings.value = { ...settings.value, ...patch }
    await api.settings.set({ ...settings.value })
  }

  function toast(text: string, action?: Toast['action'], ms = 4000): void {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, text, action })
    setTimeout(() => dismiss(id), ms)
  }
  function dismiss(id: number): void { toasts.value = toasts.value.filter((t) => t.id !== id) }

  async function addSolve(s: NewSolve): Promise<Solve> {
    const saved = await api.solves.add(s)
    solves.value.push(saved)
    return saved
  }
  async function setPenalty(id: number, penalty: Penalty): Promise<void> {
    await api.solves.setPenalty(id, penalty)
    const s = solves.value.find((x) => x.id === id)
    if (s) s.penalty = penalty
  }
  async function removeSolves(ids: number[]): Promise<void> {
    const removed = solves.value.filter((s) => ids.includes(s.id))
    await api.solves.remove([...ids])
    solves.value = solves.value.filter((s) => !ids.includes(s.id))
    toast(removed.length === 1 ? 'Resultado apagado.' : `${removed.length} resultados apagados.`, {
      label: 'Desfazer',
      run: async () => {
        await api.solves.restore(removed.map((s) => s.id))
        solves.value = [...solves.value, ...removed].sort((a, b) => a.createdAt - b.createdAt || a.id - b.id)
      }
    }, 8000)
  }
  async function toggleGoal(id: string): Promise<void> {
    const done = !goals.value.has(id)
    await api.goals.set(id, done)
    if (done) goals.value.add(id)
    else goals.value.delete(id)
  }

  return { ready, user, settings, solves, goals, update, toasts, focus, puzzle, current, of, load, init, logout, saveSettings, toast, dismiss, addSolve, setPenalty, removeSolves, toggleGoal }
})
