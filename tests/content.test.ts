import { describe, expect, it } from 'vitest'
import { ARTICLES, GOALS } from '@content/index'
import { CLL, F2L, FOUR, OLL, OLL_CORNERS, OLL_EDGES, ORTEGA_OLL, ORTEGA_PBL, PLL, PYRA_INSERT, PYRA_L4E, PYRA_LL, type Alg } from '@content/algs'
import { describeF2L, maskFor } from '@core/masks'
import { applyAlg, caseState, colorsOf, getPuzzle, isSolved, solvedState, tokenize, type State } from '@core/puzzle'
import { LEVELS, PUZZLES } from '@core/types'

const p3 = getPuzzle('333'), base3 = applyAlg(p3, solvedState(p3), 'z2')
const grid = (p: typeof p3, i: number): number[] => p.pieces[p.facelets[i].piece].grid
const AUF = ['', 'U', 'U2', "U'"]
const isTop = (i: number): boolean => grid(p3, i)[1] === 2
const f2lIntact = (s: State): boolean => s.every((v, i) => isTop(i) || v === base3[i])
const yellowTop = (s: State): boolean => p3.facelets.every((f, i) => f.face !== 'U' || colorsOf(p3, s)[i] === 'D')
const orientation = (s: State): string => AUF.map((u) => colorsOf(p3, applyAlg(p3, s, u)).map((c, i) => (isTop(i) ? +(c === 'D') : '')).join('')).sort()[0]
const permutationClass = (s: State): string => {
  const ring = ['F', 'L', 'B', 'R']
  return AUF.flatMap((u) => ring.map((_, y) => colorsOf(p3, applyAlg(p3, s, u)).map((c, i) => (isTop(i) ? (ring.includes(c) ? ring[(ring.indexOf(c) + y) % 4] : c) : '')).join(''))).sort()[0]
}

describe('3x3', () => {
  it('os 57 OLL preservam o F2L e são todos distintos: o conjunto está completo', () => {
    const seen = OLL.map((a) => { const s = caseState(p3, a.alg); expect(f2lIntact(s), a.name).toBe(true); expect(yellowTop(s), a.name).toBe(false); return orientation(s) })
    expect(new Set(seen).size).toBe(57)
  })
  it('os 21 PLL preservam F2L e orientação e são todos distintos', () => {
    const seen = PLL.map((a) => { const s = caseState(p3, a.alg); expect(f2lIntact(s) && yellowTop(s), a.name).toBe(true); return permutationClass(s) })
    expect(new Set(seen).size).toBe(21)
    expect(seen).not.toContain(permutationClass(base3))
  })
  it('OLL em duas etapas: 3 desenhos de meios e 7 de cantos com cruz pronta', () => {
    const edges = (s: State): number => p3.facelets.filter((f, i) => f.face === 'U' && grid(p3, i).filter((v) => v === 1).length === 1 && colorsOf(p3, s)[i] === 'D').length
    expect(OLL_EDGES.map((a) => edges(caseState(p3, a.alg)))).toEqual([2, 2, 0])
    const corners = OLL_CORNERS.map((a) => { const s = caseState(p3, a.alg); expect(f2lIntact(s), a.name).toBe(true); expect(edges(s), a.name).toBe(4); return orientation(s) })
    expect(new Set(corners).size).toBe(7)
  })
  it('meios só, cantos só: os grupos do PLL dizem a verdade', () => {
    const moved = (a: Alg): Set<string> => {
      const s = caseState(p3, a.alg)
      const best = AUF.map((u) => applyAlg(p3, s, u)).map((t) => t.flatMap((v, i) => (v === base3[i] ? [] : [grid(p3, i).includes(1) ? 'meio' : 'canto']))).sort((x, y) => x.length - y.length)[0]
      return new Set(best)
    }
    for (const a of PLL) if (a.group === 'Só meios') expect([...moved(a)], a.name).toEqual(['meio'])
    for (const a of PLL) if (a.group === 'Só cantos') expect([...moved(a)], a.name).toEqual(['canto'])
  })
  it('cada caso de F2L só tem o encaixe da frente à direita aberto e tem descrição', () => {
    for (const a of F2L) {
      const s = caseState(p3, a.alg)
      const open = new Set(s.flatMap((v, i) => (isTop(i) || v === base3[i] ? [] : [grid(p3, i).join('')])))
      expect([...open].every((g) => g === '202' || g === '212') && open.size > 0, a.name).toBe(true)
      expect(describeF2L(s)).toMatch(/^Canto .+; meio .+\.$/)
    }
    expect(new Set(F2L.map((a) => describeF2L(caseState(p3, a.alg)))).size).toBe(F2L.length)
  })
})

describe('2x2', () => {
  const p = getPuzzle('222'), base = applyAlg(p, solvedState(p), 'z2')
  const cs = (a: Alg): string[] => colorsOf(p, caseState(p, a.alg))
  const pairs = (c: string[], y: number): string => ['F', 'R', 'B', 'L'].filter((f) => new Set(p.facelets.flatMap((g, i) => (g.face === f && grid(p, i)[1] === y ? [c[i]] : []))).size === 1).join('')
  it('Ortega: face branca pronta; 7 OLL distintos; PBL com os pares descritos', () => {
    for (const a of [...ORTEGA_OLL, ...ORTEGA_PBL]) expect(p.facelets.every((f, i) => f.face !== 'D' || cs(a)[i] === 'U'), a.name).toBe(true)
    const o = ORTEGA_OLL.map((a) => AUF.map((u) => colorsOf(p, applyAlg(p, caseState(p, a.alg), u)).map((c, i) => (grid(p, i)[1] === 1 ? +(c === 'D') : '')).join('')).sort()[0])
    expect(new Set(o).size).toBe(7)
    expect(ORTEGA_PBL.map((a) => [pairs(cs(a), 1), pairs(cs(a), 0)])).toEqual([['L', 'FRBL'], ['', 'FRBL'], ['B', 'B'], ['', ''], ['F', '']])
  })
  it('CLL preserva a camada de baixo inteira', () => {
    for (const a of CLL) expect(caseState(p, a.alg).every((v, i) => grid(p, i)[1] === 1 || v === base[i]), a.name).toBe(true)
  })
})

describe('4x4', () => {
  const p = getPuzzle('444'), want = colorsOf(p, applyAlg(p, solvedState(p), 'z2'))
  const wrong = (alg: string): { kind: number; g: string }[] => {
    const c = colorsOf(p, caseState(p, alg))
    return [...new Set(p.facelets.flatMap((_, i) => (c[i] === want[i] ? [] : [grid(p, i).join('')])))].map((g) => ({ g, kind: [...g].filter((v) => v === '1' || v === '2').length }))
  }
  const openEdges = (alg: string): number => {
    const c = colorsOf(p, caseState(p, alg)), by = new Map<string, Set<string>>()
    p.facelets.forEach((f, i) => { const g = grid(p, i); if (g.filter((v) => v === 1 || v === 2).length === 1) { const k = g.map((v) => (v === 1 || v === 2 ? '*' : v)).join(''); by.set(k + f.face, (by.get(k + f.face) ?? new Set()).add(c[i])) } })
    return new Set([...by].filter(([, v]) => v.size > 1).map(([k]) => k.slice(0, 3))).size
  }
  it('paridades: só mexem na última camada e com os meios pareados', () => {
    for (const a of [FOUR.ollParity, FOUR.pllParity]) { expect(wrong(a).every((w) => w.g[1] === '3' && w.kind < 2)).toBe(true); expect(openEdges(a)).toBe(0) }
    expect(wrong(FOUR.pllParity).map((w) => w.g).sort()).toEqual(['130', '133', '230', '233'])
    const c = colorsOf(p, caseState(p, FOUR.ollParity))
    const flipped = (x: string): string[] => p.facelets.flatMap((f, i) => (f.face === 'U' && grid(p, i).join('') === x ? [c[i]] : []))
    expect([flipped('133')[0], flipped('233')[0]].every((v) => v !== 'D')).toBe(true)
    expect([...flipped('031'), ...flipped('331'), ...flipped('130')]).toEqual(['D', 'D', 'D'])
  })
  it('pareamento preserva os centros e fecha os pares descritos', () => {
    for (const a of [FOUR.pairSimple, FOUR.pairFlip]) expect(wrong(a).every((w) => w.kind < 2)).toBe(true)
    expect(openEdges(FOUR.pairSimple)).toBe(3); expect(openEdges(FOUR.pairFlip)).toBe(2)
  })
  it('consertos de centros trocam os centros descritos', () => {
    const c = (a: string): string[] => wrong(a).filter((w) => w.kind === 2).map((w) => w.g)
    expect(c(FOUR.centerSwapUF)).toHaveLength(8); expect(c(FOUR.centerSwapUF).every((g) => g[1] === '3' || g[2] === '3')).toBe(true)
    expect(c(FOUR.centerSwapLR)).toHaveLength(8); expect(c(FOUR.centerSwapLR).every((g) => g[0] === '0' || g[0] === '3')).toBe(true)
    expect(c(FOUR.centerBars)).toHaveLength(4)
  })
})

describe('pirâmide', () => {
  const p = getPuzzle('pyra'), solved = solvedState(p)
  const off = (alg: string): Set<string> => new Set(caseState(p, alg).flatMap((v, i) => (v === i ? [] : [grid(p, i).join('')])))
  const TOP = ['1100', '1010', '1001'], SLOT = '0110'
  it('última camada: cinco casos distintos que só mexem nos meios de cima', () => {
    const classes = PYRA_LL.map((a) => {
      expect([...off(a.alg)].every((g) => TOP.includes(g)), a.name).toBe(true)
      return ['', 'U', "U'"].map((u) => caseState(p, u ? `${u} ${a.alg} ${u === 'U' ? "U'" : 'U'}` : a.alg).join()).sort()[0]
    })
    expect(new Set(classes).size).toBe(5)
  })
  it('L4E: só os quatro últimos meios, sem repetição', () => {
    for (const a of [...PYRA_L4E, ...PYRA_INSERT]) expect([...off(a.alg)].every((g) => [...TOP, SLOT].includes(g)) && off(a.alg).has(SLOT) === !['Dois virados'].includes(a.name) || a.name === 'Dois virados', a.name).toBe(true)
    expect(new Set(PYRA_L4E.map((a) => caseState(p, a.alg).join())).size).toBe(PYRA_L4E.length)
  })
  it('os dois encaixes cobrem as duas orientações do meio da base', () => {
    const slot = p.facelets.findIndex((f, i) => grid(p, i).join('') === SLOT && f.face === 'D')
    const seen = PYRA_INSERT.map((a) => {
      const s = caseState(p, a.alg)
      return ['', 'U', "U'"].map((u) => applyAlg(p, s, u).indexOf(slot)).sort((x, y) => x - y)[0]
    })
    expect(new Set(seen).size).toBe(2)
  })
  it('notação: três comutadores voltam ao início', () => { expect(applyAlg(p, solved, "R U R' U' R U R' U' R U R' U'")).toEqual(solved) })
})

describe('artigos e metas', () => {
  it('cada cubo tem artigos nos três níveis, com ids únicos', () => {
    expect(new Set(ARTICLES.map((a) => a.id)).size).toBe(ARTICLES.length)
    for (const { id } of PUZZLES) for (const l of LEVELS) {
      expect(ARTICLES.some((a) => a.puzzle === id && a.level === l.id), `${id} ${l.id}`).toBe(true)
      expect(GOALS.some((g) => g.puzzle === id && g.level === l.id)).toBe(true)
    }
  })
  it('toda animação roda e todo caso termina resolvido', () => {
    for (const a of ARTICLES) for (const b of a.blocks) {
      const p = getPuzzle(a.puzzle)
      if (b.t === 'demo') {
        maskFor(a.puzzle, b.mask)
        if (b.from === 'case') { const s = caseState(p, b.alg); expect(isSolved(p, s), `${a.id}: ${b.title}`).toBe(false); expect(isSolved(p, applyAlg(p, s, b.alg)), `${a.id}: ${b.title}`).toBe(true) } else applyAlg(p, solvedState(p), b.alg)
      }
      if (b.t === 'cases') for (const c of b.cases) expect(isSolved(p, applyAlg(p, caseState(p, c.alg), c.alg)), c.name).toBe(true)
    }
  })
  it('sequências citadas no texto usam notação válida', () => {
    for (const a of ARTICLES) for (const m of JSON.stringify(a.blocks).matchAll(/`([^`]+)`/g)) for (const t of tokenize(m[1])) expect(() => getPuzzle(a.puzzle).turn(t), `${a.id}: ${t}`).not.toThrow()
  })
  it('links das metas existem', () => {
    expect(new Set(GOALS.map((g) => g.id)).size).toBe(GOALS.length)
    for (const g of GOALS) if (g.article) expect(ARTICLES.some((a) => a.id === g.article), g.article).toBe(true)
  })
})
