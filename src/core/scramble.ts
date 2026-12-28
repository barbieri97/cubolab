import type { PuzzleId } from './types'

const pick = <T>(xs: T[]): T => {
  // Amostragem por rejeição para não favorecer nenhum movimento.
  const limit = Math.floor(2 ** 32 / xs.length) * xs.length
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return xs[buf[0] % xs.length]
}

/** Reserva por movimentos aleatórios, usada se o gerador de estado aleatório falhar. */
export function randomMoves(puzzle: PuzzleId): string {
  const out: string[] = []
  if (puzzle === 'pyra') {
    let last = ''
    while (out.length < 11) {
      const f = pick(['U', 'L', 'R', 'B'].filter((x) => x !== last))
      last = f
      out.push(f + pick(['', "'"]))
    }
    for (const tip of ['u', 'l', 'r', 'b']) { const s = pick(['', "'", null]); if (s !== null) out.push(tip + s) }
    return out.join(' ')
  }
  const faces = puzzle === '222' ? ['R', 'U', 'F'] : ['R', 'U', 'F', 'L', 'D', 'B', ...(puzzle === '444' ? ['Rw', 'Uw', 'Fw'] : [])]
  const axis = (f: string): number => ({ R: 0, L: 0, U: 1, D: 1, F: 2, B: 2 })[f[0]]!
  const length = { '222': 11, '333': 22, '444': 44 }[puzzle]
  const used: string[] = []
  while (out.length < length) {
    const f = pick(faces)
    const run: string[] = []
    for (let i = used.length - 1; i >= 0 && axis(used[i]) === axis(f); i--) run.push(used[i])
    if (run.includes(f)) continue
    used.push(f)
    out.push(f + pick(['', "'", '2']))
  }
  return out.join(' ')
}
