import type { Level, PuzzleId, Solve } from './types'

export const effective = (s: Pick<Solve, 'timeMs' | 'penalty'>): number =>
  s.penalty === 'dnf' ? Infinity : s.timeMs + (s.penalty === 'plus2' ? 2000 : 0)

const avg = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length

/** Média simples das 10 últimas resoluções válidas: é a medida de desempenho do app. */
export function mean10(solves: Solve[]): number | null {
  const valid = solves.map(effective).filter(Number.isFinite).slice(-10)
  return valid.length === 10 ? avg(valid) : null
}

/** Média aparada no estilo WCA: sem o melhor e o pior das n últimas; dois DNFs invalidam. */
export function averageOf(solves: Solve[], n: 5 | 12): number | null {
  if (solves.length < n) return null
  return avg(solves.slice(-n).map(effective).sort((a, b) => a - b).slice(1, -1))
}

export const best = (solves: Solve[]): number | null => {
  const v = Math.min(...solves.map(effective))
  return Number.isFinite(v) ? v : null
}

/** Média móvel alinhada a cada resolução válida; null enquanto não há 10. */
export function rolling10(times: number[]): (number | null)[] {
  return times.map((_, i) => (i < 9 ? null : avg(times.slice(i - 9, i + 1))))
}

/** Variação das 10 últimas em relação às 10 anteriores; negativo é mais rápido. */
export function trend(solves: Solve[]): number | null {
  const v = solves.map(effective).filter(Number.isFinite)
  if (v.length < 20) return null
  const before = avg(v.slice(-20, -10))
  return (avg(v.slice(-10)) - before) / before
}

/** Ids muito fora do padrão recente (mediana ± 3,5 desvios absolutos medianos, em escala log). */
export function outliers(solves: Solve[]): Map<number, 'rapido' | 'lento'> {
  const out = new Map<number, 'rapido' | 'lento'>()
  const valid = solves.filter((s) => Number.isFinite(effective(s)))
  if (valid.length < 8) return out
  const median = (xs: number[]): number => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
  valid.forEach((s, i) => {
    const from = Math.max(0, Math.min(i - 12, valid.length - 25))
    const near = valid.slice(from, from + 25).map((x) => Math.log(effective(x)))
    const m = median(near)
    const mad = Math.max(0.05, 1.4826 * median(near.map((x) => Math.abs(x - m))))
    const z = (Math.log(effective(s)) - m) / mad
    if (Math.abs(z) > 3.5) out.set(s.id, z < 0 ? 'rapido' : 'lento')
  })
  return out
}

/** Limites em segundos da média de 10: abaixo do primeiro é intermediário, abaixo do segundo é avançado. */
export const LEVEL_LIMITS: Record<PuzzleId, [number, number]> = { '222': [20, 7], '333': [60, 25], '444': [180, 75], pyra: [20, 8] }

export function levelFor(puzzle: PuzzleId, meanMs: number): Level {
  const [mid, high] = LEVEL_LIMITS[puzzle]
  return meanMs < high * 1000 ? 'avancado' : meanMs < mid * 1000 ? 'intermediario' : 'iniciante'
}

/** Trunca, como manda o regulamento da WCA para tempos individuais. */
export function formatTime(ms: number | null | undefined, decimals: 1 | 2 | 3 = 2): string {
  if (ms === null || ms === undefined) return '--'
  if (!Number.isFinite(ms)) return 'DNF'
  const unit = 10 ** (3 - decimals)
  const t = Math.floor(ms / unit) * unit
  const h = Math.floor(t / 3600000), m = Math.floor(t / 60000) % 60, s = Math.floor(t / 1000) % 60
  const frac = String(t % 1000).padStart(3, '0').slice(0, decimals)
  const sec = `${m || h ? String(s).padStart(2, '0') : s},${frac}`
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : m ? `${m}:${sec}` : sec
}
export const formatAverage = (ms: number | null | undefined): string =>
  formatTime(ms === null || ms === undefined || !Number.isFinite(ms) ? ms : Math.round(ms / 10) * 10)
