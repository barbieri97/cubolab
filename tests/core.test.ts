import { describe, expect, it } from 'vitest'
import { applyAlg, getPuzzle, invertAlg, isSolved, solvedState } from '@core/puzzle'
import { randomMoves } from '@core/scramble'
import { averageOf, formatTime, levelFor, mean10, outliers, trend } from '@core/stats'
import { PUZZLES, type PuzzleId, type Solve } from '@core/types'

const order = (id: PuzzleId, alg: string): number => {
  const p = getPuzzle(id), start = solvedState(p)
  let s = start, n = 0
  do { s = applyAlg(p, s, alg); n++ } while (s.some((v, i) => v !== start[i]) && n < 2000)
  return n
}
const colorOrder = (id: PuzzleId, alg: string): number => {
  const p = getPuzzle(id)
  let s = solvedState(p), n = 0
  do { s = applyAlg(p, s, alg); n++ } while (!isSolved(p, s) && n < 2000)
  return n
}

describe('motor', () => {
  it('tem o número certo de adesivos e peças', () => {
    expect(PUZZLES.map((p) => getPuzzle(p.id).facelets.length)).toEqual([24, 54, 96, 36])
    expect(PUZZLES.map((p) => getPuzzle(p.id).pieces.length)).toEqual([8, 26, 56, 14])
  })
  it('reproduz ordens conhecidas', () => {
    expect(order('333', "R U R' U'")).toBe(6)
    expect(order('333', 'R U')).toBe(105)
    expect(order('333', "R U2 D' B D'")).toBe(1260)
    expect(order('222', "R U R' U'")).toBe(6)
    expect(order('pyra', 'U')).toBe(3)
    expect(order('pyra', "R U R' U'")).toBe(3 * 1) // comutador de vértices vizinhos: ciclo de 3 arestas
    expect(colorOrder('333', "M2 E2 S2")).toBe(2)
  })
  it('relaciona giros largos, fatias e rotações', () => {
    const same = (id: PuzzleId, a: string, b: string): void => {
      const p = getPuzzle(id)
      expect(applyAlg(p, solvedState(p), a)).toEqual(applyAlg(p, solvedState(p), b))
    }
    same('333', 'Rw', 'L x'); same('333', 'r', 'Rw'); same('333', "M", "L' R x'")
    same('333', "E", "D' U y'"); same('333', 'S', "F' B z")
    same('444', 'Rw', 'R 2R'); same('444', '3Rw', 'L x'); same('222', 'R', 'L x')
  })
  it('movimento e inverso se anulam em embaralhamentos aleatórios', () => {
    for (const { id } of PUZZLES) for (let i = 0; i < 25; i++) {
      const p = getPuzzle(id), alg = randomMoves(id), s = applyAlg(p, solvedState(p), alg)
      expect(new Set(s).size).toBe(p.facelets.length)
      expect(isSolved(p, s)).toBe(false)
      expect(applyAlg(p, s, invertAlg(alg))).toEqual(solvedState(p))
    }
  })
  it('recusa notação inválida', () => {
    expect(() => getPuzzle('222').turn('M')).toThrow()
    expect(() => getPuzzle('333').turn('Q')).toThrow()
    expect(() => getPuzzle('pyra').turn('F')).toThrow()
  })
})

const make = (times: (number | 'dnf')[]): Solve[] => times.map((t, i) => ({
  id: i + 1, puzzle: '333', mode: 'physical', timeMs: t === 'dnf' ? 1 : t, penalty: t === 'dnf' ? 'dnf' : 'none', scramble: '', createdAt: i
}))

describe('estatísticas', () => {
  it('média de 10 ignora DNF e exige 10 válidas', () => {
    expect(mean10(make(Array(9).fill(1000)))).toBeNull()
    expect(mean10(make([99999, ...Array(9).fill(1000), 'dnf', 2000]))).toBe(1100)
  })
  it('soma +2', () => {
    const s = make(Array(10).fill(1000)); s[0].penalty = 'plus2'
    expect(mean10(s)).toBe(1200)
  })
  it('ao5 apara extremos; um DNF é o pior, dois invalidam', () => {
    expect(averageOf(make([1000, 2000, 3000, 4000, 90000]), 5)).toBe(3000)
    expect(averageOf(make([1000, 2000, 3000, 4000, 'dnf']), 5)).toBe(3000)
    expect(averageOf(make([1000, 2000, 3000, 'dnf', 'dnf']), 5)).toBe(Infinity)
    expect(averageOf(make([1000]), 5)).toBeNull()
  })
  it('tendência compara as duas últimas dezenas', () => {
    expect(trend(make([...Array(10).fill(2000), ...Array(10).fill(1000)]))).toBeCloseTo(-0.5)
  })
  it('aponta tempos fora do padrão', () => {
    const t = Array.from({ length: 20 }, (_, i) => 30000 + (i % 5) * 1500)
    t[7] = 900; t[15] = 240000
    expect([...outliers(make(t))]).toEqual([[8, 'rapido'], [16, 'lento']])
    expect(outliers(make(Array(20).fill(1000))).size).toBe(0)
  })
  it('níveis nos limites', () => {
    expect(levelFor('333', 60000)).toBe('iniciante')
    expect(levelFor('333', 59999)).toBe('intermediario')
    expect(levelFor('333', 24999)).toBe('avancado')
  })
  it('formata truncando', () => {
    expect(formatTime(12678)).toBe('12,67'); expect(formatTime(12678, 3)).toBe('12,678')
    expect(formatTime(65004)).toBe('1:05,00'); expect(formatTime(3600000)).toBe('1:00:00,00'); expect(formatTime(Infinity)).toBe('DNF')
  })
})
