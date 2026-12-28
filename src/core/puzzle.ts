import type { PuzzleId } from './types'

/**
 * Motor geométrico único para NxN e Pyraminx. Cada adesivo tem posição e normal no espaço;
 * um giro é uma rotação de camadas e a permutação resultante sai da própria geometria.
 * O estado guarda, para cada posição, o id do adesivo que está nela (não só a cor).
 */
export type V3 = [number, number, number]
export type State = number[]

export interface Facelet { center: V3; normal: V3; poly: V3[]; piece: number; face: string }
export interface Piece { center: V3; polys: V3[][]; /** coordenadas inteiras da peça */ grid: number[] }
export interface Turn {
  token: string
  axis: V3
  /** ângulo total em radianos, regra da mão direita */
  angle: number
  /** camada de cada peça ao longo do eixo; o desenho usa isto para ordenar fatias */
  layerOf: number[]
  layers: number[]
}
export interface Puzzle {
  id: PuzzleId
  size: number
  facelets: Facelet[]
  pieces: Piece[]
  faces: string[]
  turn(token: string): Turn
}

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a: V3): V3 => scale(a, 1 / Math.hypot(...a))
export const mean = (ps: V3[]): V3 => scale(ps.reduce(add, [0, 0, 0]), 1 / ps.length)
export function rotate(p: V3, axis: V3, angle: number): V3 {
  const c = Math.cos(angle), s = Math.sin(angle)
  return add(add(scale(p, c), scale(cross(axis, p), s)), scale(axis, dot(axis, p) * (1 - c)))
}

const FACE_AXIS: Record<string, V3> = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] }
const parseAmount = (suffix: string): number => (suffix.startsWith('2') ? 2 : 1) * (suffix.endsWith("'") ? -1 : 1)

function makeCube(id: PuzzleId, n: number): Puzzle {
  const pieces: Piece[] = []
  const facelets: Facelet[] = []
  const h = 1 / n
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    if ([x, y, z].every((v) => v > 0 && v < n - 1)) continue
    const center = [x, y, z].map((v) => -1 + (2 * v + 1) * h) as V3
    const piece: Piece = { center, polys: [], grid: [x, y, z] }
    for (const [face, normal] of Object.entries(FACE_AXIS)) {
      const u: V3 = [Math.abs(normal[1]), Math.abs(normal[2]), Math.abs(normal[0])]
      const v = cross(normal, u)
      const mid = add(center, scale(normal, h))
      const poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(mid, add(scale(u, a * h), scale(v, b * h))))
      piece.polys.push(poly)
      if (Math.abs(dot(mid, normal) - 1) < 1e-6) facelets.push({ center: mid, normal, poly, piece: pieces.length, face })
    }
    pieces.push(piece)
  }

  const cache = new Map<string, Turn>()
  const turn = (token: string): Turn => {
    const hit = cache.get(token)
    if (hit) return hit
    const m = /^(\d?)([URFDLB]w|[URFDLBurfdlb]|[MESxyz])(2'|2|')?$/.exec(token)
    if (!m) throw new Error(`Movimento inválido: ${token}`)
    const [, prefix, base, suffix = ''] = m
    let face: string
    let layers: number[]
    const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i + 1)
    if ('xyz'.includes(base)) { face = { x: 'R', y: 'U', z: 'F' }[base]!; layers = range(n) }
    else if ('MES'.includes(base)) {
      if (n !== 3) throw new Error(`${token} só existe no 3x3`)
      face = { M: 'L', E: 'D', S: 'F' }[base]!; layers = [2]
    } else if (base.endsWith('w') || base === base.toLowerCase()) {
      if (n < 3 || (n > 3 && !base.endsWith('w'))) throw new Error(`Movimento inválido: ${token}`)
      face = base[0].toUpperCase(); layers = range(prefix ? +prefix : 2)
    } else { face = base; layers = [prefix ? +prefix : 1] }
    if (layers.some((l) => l > n)) throw new Error(`Movimento inválido: ${token}`)
    const axis = FACE_AXIS[face]
    const layerOf = pieces.map((p) => Math.round(((1 - dot(p.center, axis)) * n + 1) / 2))
    const t = { token, axis, angle: -parseAmount(suffix) * Math.PI / 2, layerOf, layers }
    cache.set(token, t)
    return t
  }
  return { id, size: n, facelets, pieces, faces: Object.keys(FACE_AXIS), turn }
}

/** Vértices U, L, R, B; a face leva o nome da posição (F é oposta ao vértice B). */
export const PYRA_VERTICES: Record<string, V3> = (() => {
  const r = (2 * Math.SQRT2) / 3, k = 1.32
  return {
    U: scale([0, 1, 0], k), L: scale([-r * Math.sin(Math.PI / 3), -1 / 3, r / 2], k),
    R: scale([r * Math.sin(Math.PI / 3), -1 / 3, r / 2], k), B: scale([0, -1 / 3, -r], k)
  }
})()

function makePyraminx(): Puzzle {
  const names = ['U', 'L', 'R', 'B']
  const V = names.map((v) => PYRA_VERTICES[v])
  const opposite = ['D', 'R', 'L', 'F']
  const pieces: Piece[] = []
  const facelets: Facelet[] = []
  const point = (b: number[]): V3 => b.reduce<V3>((acc, w, i) => add(acc, scale(V[i], w / 3)), [0, 0, 0])
  const e = (i: number): number[] => [0, 1, 2, 3].map((j) => (i === j ? 1 : 0))
  const sum = (...vs: number[][]): number[] => [0, 1, 2, 3].map((i) => vs.reduce((s, v) => s + v[i], 0))

  const push = (grid: number[], tris: number[][][]): void => {
    const center = mean(tris.flat().map(point))
    tris.forEach((tri) => {
      const side = [0, 1, 2, 3].find((i) => tri.every((b) => b[i] === 0))
      if (side === undefined) return
      const poly = tri.map(point)
      facelets.push({ center: mean(poly), normal: unit(scale(V[side], -1)), poly, piece: pieces.length, face: opposite[side] })
    })
    pieces.push({ center, polys: tris.map((t) => t.map(point)), grid })
  }
  for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) {
    const a = sum(e(i), e(j))
    push(a, [0, 1, 2, 3].map((skip) => [0, 1, 2, 3].filter((k) => k !== skip).map((k) => sum(a, e(k)))))
  }
  for (let i = 0; i < 4; i++) {
    const tris: number[][][] = []
    for (let p = 0; p < 4; p++) {
      const others = [0, 1, 2, 3].filter((k) => k !== p)
      tris.push(others.map((q) => sum(e(i), e(p), e(q))))
      tris.push([[0, 1], [0, 2], [1, 2]].map(([a, b]) => sum(e(i), e(others[a]), e(others[b]))))
    }
    push(e(i), tris)
  }

  const cache = new Map<string, Turn>()
  const turn = (token: string): Turn => {
    const hit = cache.get(token)
    if (hit) return hit
    const m = /^([ULRBulrb]|y)(2'|2|')?$/.exec(token)
    if (!m) throw new Error(`Movimento inválido: ${token}`)
    const base = m[1]
    const i = base === 'y' ? 0 : names.indexOf(base.toUpperCase())
    const layers = base === 'y' ? [1, 2, 3] : base === base.toLowerCase() ? [1] : [1, 2]
    // Pontas têm coordenada 2 no próprio vértice; o centro axial (soma 1) e as arestas têm 1.
    const layerOf = pieces.map((p) => 3 - p.grid[i])
    const amount = ((parseAmount(m[2] ?? '') % 3) + 3) % 3 === 1 ? 1 : -1
    const t = { token, axis: unit(V[i]), angle: -amount * (2 * Math.PI) / 3, layerOf, layers }
    cache.set(token, t)
    return t
  }
  return { id: 'pyra', size: 3, facelets, pieces, faces: ['F', 'L', 'R', 'D'], turn }
}

const built = new Map<PuzzleId, Puzzle>()
export function getPuzzle(id: PuzzleId): Puzzle {
  let p = built.get(id)
  if (!p) built.set(id, (p = id === 'pyra' ? makePyraminx() : makeCube(id, +id[0])))
  return p
}

const perms = new WeakMap<Turn, number[]>()
const key = (p: V3, n: V3): string => [...p, ...n].map((v) => Math.round(v * 200)).map((v) => v || 0).join()

/** permutation[destino] = origem */
export function permutation(puzzle: Puzzle, turn: Turn): number[] {
  const hit = perms.get(turn)
  if (hit) return hit
  const index = new Map(puzzle.facelets.map((f, i) => [key(f.center, f.normal), i]))
  const perm = puzzle.facelets.map((_, i) => i)
  puzzle.facelets.forEach((f, i) => {
    if (!turn.layers.includes(turn.layerOf[f.piece])) return
    const dest = index.get(key(rotate(f.center, turn.axis, turn.angle), rotate(f.normal, turn.axis, turn.angle)))
    if (dest === undefined) throw new Error(`Geometria inconsistente em ${turn.token}`)
    perm[dest] = i
  })
  perms.set(turn, perm)
  return perm
}

export const solvedState = (p: Puzzle): State => p.facelets.map((_, i) => i)
export const applyTurn = (p: Puzzle, s: State, t: Turn): State => permutation(p, t).map((src) => s[src])
export const tokenize = (alg: string): string[] => alg.replace(/[()[\],]/g, ' ').replace(/’/g, "'").split(/\s+/).filter(Boolean)
export const applyAlg = (p: Puzzle, s: State, alg: string | string[]): State =>
  (typeof alg === 'string' ? tokenize(alg) : alg).reduce((acc, t) => applyTurn(p, acc, p.turn(t)), s)

export const invertToken = (t: string): string => (t.endsWith("2'") ? t.slice(0, -1) : t.endsWith('2') ? t : t.endsWith("'") ? t.slice(0, -1) : `${t}'`)
export const invertAlg = (alg: string): string => tokenize(alg).reverse().map(invertToken).join(' ')

export const colorsOf = (p: Puzzle, s: State): string[] => s.map((id) => p.facelets[id].face)

/** Resolvido quando cada face tem uma só cor, em qualquer orientação do cubo inteiro. */
export function isSolved(p: Puzzle, s: State): boolean {
  const colors = colorsOf(p, s)
  const seen: Record<string, string> = {}
  return p.facelets.every((f, i) => (seen[f.face] ??= colors[i]) === colors[i])
}

const ROTATIONS = ['', 'x', 'x2', "x'", 'z', "z'"].flatMap((a) => ['', 'y', 'y2', "y'"].map((b) => `${a} ${b}`.trim()))

/**
 * Estado inicial de um caso: aplicar `alg` a ele leva ao cubo resolvido com branco embaixo.
 * Compensa giros largos e rotações, para o caso sempre começar com verde na frente.
 */
export function caseState(p: Puzzle, alg: string, base = p.id === 'pyra' ? '' : 'z2'): State {
  const inverse = invertAlg(alg)
  const reference = applyAlg(p, solvedState(p), base)
  if (p.id === '222' || p.id === 'pyra') return applyAlg(p, reference, inverse)
  if (p.id === '444') {
    // Sem centros fixos, a orientação certa é a que mais se parece com o cubo resolvido.
    const want = colorsOf(p, reference)
    const wrong = (s: State): number => colorsOf(p, s).filter((c, i) => c !== want[i]).length
    return ROTATIONS.map((r) => applyAlg(p, applyAlg(p, reference, r), inverse)).reduce((a, b) => (wrong(b) < wrong(a) ? b : a))
  }
  const centers = p.facelets.flatMap((f, i) => (p.pieces[f.piece].grid.filter((g) => g === 1).length === 2 ? [i] : []))
  for (const r of ROTATIONS) {
    const s = applyAlg(p, applyAlg(p, reference, r), inverse)
    if (centers.every((i) => s[i] === reference[i])) return s
  }
  throw new Error(`Sem orientação para ${alg}`)
}
