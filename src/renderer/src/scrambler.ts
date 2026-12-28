import { randomMoves } from '@core/scramble'
import type { PuzzleId } from '@core/types'

const EVENT: Record<PuzzleId, string> = { '222': '222', '333': '333', '444': '444', pyra: 'pyram' }
type Generator = { randomScrambleForEvent(event: string): Promise<{ toString(): string }> }
let library: Promise<Generator> | null = null

async function generate(puzzle: PuzzleId): Promise<string> {
  try {
    const url = new URL('vendor/cubing/scramble.js', location.origin + location.pathname).href
    library ??= import(/* @vite-ignore */ url) as Promise<Generator>
    const slow = new Promise<never>((_, fail) => setTimeout(() => fail(new Error('tempo esgotado')), 45000))
    return (await Promise.race([(await library).randomScrambleForEvent(EVENT[puzzle]), slow])).toString()
  } catch (e) {
    console.warn('Gerador de estado aleatório indisponível; usando movimentos aleatórios.', e)
    return randomMoves(puzzle)
  }
}

const next = new Map<PuzzleId, Promise<string>>()
/** Entrega um embaralhamento e já deixa o próximo sendo calculado em segundo plano. */
export async function nextScramble(puzzle: PuzzleId): Promise<string> {
  const ready = next.get(puzzle) ?? generate(puzzle)
  next.delete(puzzle)
  const scramble = await ready
  if (!next.has(puzzle)) next.set(puzzle, generate(puzzle))
  return scramble
}
