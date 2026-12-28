import { formatAverage, LEVEL_LIMITS, levelFor, mean10, effective } from '@core/stats'
import { levelName, type Level, type PuzzleId, type Solve } from '@core/types'

export interface LevelInfo { level: Level | null; name: string; mean: number | null; count: number; hint: string }
export function levelInfo(puzzle: PuzzleId, solves: Solve[]): LevelInfo {
  const mean = mean10(solves)
  const count = Math.min(10, solves.filter((s) => Number.isFinite(effective(s))).length)
  if (mean === null) return { level: null, name: `Calibrando (${count}/10)`, mean, count, hint: `Faltam ${10 - count} resoluções válidas para estimar seu nível.` }
  const level = levelFor(puzzle, mean)
  const target = level === 'iniciante' ? 0 : level === 'intermediario' ? 1 : null
  const hint = target === null
    ? 'Você está na faixa mais rápida do app. Agora o adversário é o seu recorde.'
    : `Baixe a média em ${formatAverage(mean - LEVEL_LIMITS[puzzle][target] * 1000)} s para chegar ao ${target ? 'avançado' : 'intermediário'}.`
  return { level, name: levelName(level), mean, count, hint }
}
export const formatDate = (t: number, time = true): string =>
  new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) }).format(t)
