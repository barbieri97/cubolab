import { onBeforeUnmount, onMounted, ref } from 'vue'

export type Phase = 'idle' | 'armed' | 'inspecting' | 'inspectArmed' | 'running'

/**
 * Cronômetro por eventos: início e fim usam o instante em que o sistema registrou a tecla
 * (event.timeStamp, relógio monotônico), não o quadro em que a tela foi desenhada.
 */
export function useTimer(opts: { inspection: () => boolean; enabled: () => boolean; onStop: (ms: number, inspectionMs: number | null) => void }) {
  const phase = ref<Phase>('idle')
  const elapsed = ref(0)
  let startedAt = 0, inspectAt = 0, frame = 0, ignoreRelease = false
  let inspectionUsed: number | null = null

  const loop = (): void => {
    elapsed.value = Math.max(0, performance.now() - (phase.value === 'running' ? startedAt : inspectAt))
    frame = requestAnimationFrame(loop)
  }
  const go = (p: Phase): void => {
    phase.value = p
    cancelAnimationFrame(frame)
    if (p === 'running' || p === 'inspecting' || p === 'inspectArmed') loop()
  }
  function press(at: number): void {
    if (phase.value === 'running') {
      const ms = at - startedAt
      elapsed.value = ms
      ignoreRelease = true
      go('idle')
      opts.onStop(ms, inspectionUsed)
    } else if (phase.value === 'idle') go('armed')
    else if (phase.value === 'inspecting') go('inspectArmed')
  }
  function release(at: number): void {
    if (ignoreRelease) { ignoreRelease = false; return }
    if (phase.value === 'armed' && opts.inspection()) { inspectAt = at; go('inspecting') }
    else if (phase.value === 'armed' || phase.value === 'inspectArmed') {
      inspectionUsed = phase.value === 'inspectArmed' ? at - inspectAt : null
      startedAt = at
      go('running')
    }
  }
  function cancel(): void {
    if (phase.value !== 'running') { elapsed.value = 0; go('idle') }
    ignoreRelease = false
  }

  const typing = (e: KeyboardEvent): boolean => e.target instanceof HTMLElement && !!e.target.closest('input, select, textarea, [role=dialog]')
  const down = (e: KeyboardEvent): void => {
    if (e.code === 'Escape' && phase.value !== 'running') return cancel()
    if (e.code !== 'Space' || typing(e) || (!opts.enabled() && phase.value === 'idle')) return
    e.preventDefault()
    if (!e.repeat) press(e.timeStamp)
  }
  const up = (e: KeyboardEvent): void => {
    if (e.code !== 'Space' || typing(e)) return
    e.preventDefault()
    release(e.timeStamp)
  }
  // Se a janela perde o foco com a barra pressionada, a soltura nunca chega: desarma em vez de travar.
  const blur = (): void => { if (phase.value === 'armed') cancel(); else if (phase.value === 'inspectArmed') go('inspecting'); ignoreRelease = false }
  onMounted(() => { addEventListener('keydown', down, true); addEventListener('keyup', up, true); addEventListener('blur', blur) })
  onBeforeUnmount(() => { cancelAnimationFrame(frame); removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('blur', blur) })
  return { phase, elapsed, cancel }
}
