import { cross, dot, mean, rotate, scale, unit, add, type Facelet, type Puzzle, type State, type Turn, type V3 } from './puzzle'

export interface View { yaw: number; pitch: number }
export interface Partial3D { turn: Turn; /** 0 a 1 do ângulo total */ progress: number }
export interface DrawOptions {
  puzzle: Puzzle
  state: State
  view: View
  width: number
  height: number
  moving?: Partial3D | null
  /** ids de adesivos em destaque; os demais ficam neutros */
  mask?: Set<number> | null
  muted?: string
}
export interface Hit { facelet: number; points: [number, number][] }

const CUBE = { U: '#f4f3ee', D: '#ffd21f', F: '#14a35a', B: '#2263dd', R: '#d92b3c', L: '#ff7d1c' } as Record<string, string>
const PYRA = { F: '#14a35a', D: '#ffd21f', L: '#d92b3c', R: '#2263dd' } as Record<string, string>
export const stickerColor = (p: Puzzle, face: string): string => (p.id === 'pyra' ? PYRA : CUBE)[face]
export const defaultView = (id: string): View => (id === 'pyra' ? { yaw: -0.82, pitch: 0.24 } : { yaw: -0.62, pitch: 0.5 })

const EYE = 8
const LIGHT = unit([0.25, 0.9, 0.75])
const BODY = '#0d0e11'

interface Cut { layer: number; normal: V3; poly: V3[] }
const cutCache = new WeakMap<Puzzle, Map<string, Cut[]>>()

/** Envoltória convexa, no plano, dos polígonos internos que ficam expostos quando uma camada gira. */
function cutsFor(p: Puzzle, t: Turn): Cut[] {
  let byAxis = cutCache.get(p)
  if (!byAxis) cutCache.set(p, (byAxis = new Map()))
  const k = t.axis.map((v) => v.toFixed(3)).join()
  const hit = byAxis.get(k)
  if (hit) return hit
  const groups = new Map<string, { layer: number; normal: V3; points: V3[] }>()
  p.pieces.forEach((piece, i) => piece.polys.forEach((poly) => {
    const n = unit(cross(add(poly[1], scale(poly[0], -1)), add(poly[2], scale(poly[0], -1))))
    if (Math.abs(Math.abs(dot(n, t.axis)) - 1) > 1e-3) return
    const side = Math.sign(dot(add(mean(poly), scale(piece.center, -1)), t.axis))
    const id = `${t.layerOf[i]}:${side}`
    if (!groups.has(id)) groups.set(id, { layer: t.layerOf[i], normal: scale(t.axis, side), points: [] })
    groups.get(id)!.points.push(...poly)
  }))
  const cuts = [...groups.values()].map(({ layer, normal, points }) => {
    const u = unit(cross(normal, Math.abs(normal[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
    const v = cross(normal, u)
    const pts = points.map((q) => ({ q, x: dot(q, u), y: dot(q, v) })).sort((a, b) => a.x - b.x || a.y - b.y)
    const half = (list: typeof pts): typeof pts => {
      const out: typeof pts = []
      for (const c of list) {
        while (out.length > 1) {
          const [a, b] = out.slice(-2)
          if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 1e-6) break
          out.pop()
        }
        out.push(c)
      }
      return out.slice(0, -1)
    }
    return { layer, normal, poly: [...half(pts), ...half([...pts].reverse())].map((x) => x.q) }
  })
  byAxis.set(k, cuts)
  return cuts
}

const insetCache = new WeakMap<Facelet, V3[]>()
function inset(f: Facelet, size: number): V3[] {
  let r = insetCache.get(f)
  if (!r) insetCache.set(f, (r = f.poly.map((q) => add(scale(q, f.poly.length === 3 ? 0.8 : size > 3 ? 0.87 : 0.885), scale(f.center, f.poly.length === 3 ? 0.2 : size > 3 ? 0.13 : 0.115)))))
  return r
}

function roundedPath(ctx: CanvasRenderingContext2D, pts: [number, number][], k: number): void {
  const n = pts.length
  const at = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  ctx.beginPath()
  pts.forEach((p, i) => {
    const start = at(p, pts[(i + n - 1) % n], k), end = at(p, pts[(i + 1) % n], k)
    if (i) ctx.lineTo(...start)
    else ctx.moveTo(...start)
    ctx.quadraticCurveTo(...p, ...end)
  })
  ctx.closePath()
}

function shade(hex: string, k: number): string {
  const c = [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k)))
  return `rgb(${c.join()})`
}

/** Gira do espaço do cubo para o da câmera. */
export const toCamera = (p: V3, v: View): V3 => rotate(rotate(p, [0, 1, 0], v.yaw), [1, 0, 0], v.pitch)
const fromCamera = (p: V3, v: View): V3 => rotate(rotate(p, [1, 0, 0], -v.pitch), [0, 1, 0], -v.yaw)

export function project(p: V3, o: Pick<DrawOptions, 'view' | 'width' | 'height' | 'puzzle'>): [number, number] {
  const c = toCamera(p, o.view)
  const pyra = o.puzzle.id === 'pyra'
  const k = (Math.min(o.width, o.height) * (pyra ? 0.36 : 0.275) * EYE) / (EYE - c[2])
  return [o.width / 2 + c[0] * k, o.height / 2 + (pyra ? 0.1 * Math.min(o.width, o.height) : 0) - c[1] * k]
}

/**
 * Desenha sem WebGL. As fatias são separadas por planos, então pintá-las da mais distante para a
 * mais próxima, só com as faces voltadas para a câmera, dá a oclusão correta em qualquer ângulo.
 */
export function drawPuzzle(ctx: CanvasRenderingContext2D, o: DrawOptions): Hit[] {
  const { puzzle, state, view, moving } = o
  const eye = fromCamera([0, 0, EYE], view)
  const hits: Hit[] = []
  ctx.lineJoin = 'round'

  const paint = (layer: number | null): void => {
    const turning = !!moving && layer !== null && moving.turn.layers.includes(layer)
    const angle = turning ? moving!.turn.angle * moving!.progress : 0
    const place = (p: V3): V3 => (turning ? rotate(p, moving!.turn.axis, angle) : p)
    const facing = (point: V3, normal: V3): boolean => dot(add(eye, scale(point, -1)), normal) > 0
    const fill = (poly: V3[], color: string, round: number): [number, number][] => {
      const pts = poly.map((q) => project(place(q), o))
      if (round) roundedPath(ctx, pts, round)
      else { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath() }
      ctx.fillStyle = color
      ctx.fill()
      if (!round) { ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke() }
      return pts
    }
    if (moving && layer !== null) for (const c of cutsFor(puzzle, moving.turn)) {
      if (c.layer === layer && facing(place(c.poly[0]), place(c.normal))) fill(c.poly, '#1b1d22', 0)
    }
    const visible: number[] = []
    puzzle.facelets.forEach((f, i) => {
      if (layer !== null && moving!.turn.layerOf[f.piece] !== layer) return
      if (facing(place(f.center), place(f.normal))) visible.push(i)
    })
    for (const i of visible) fill(puzzle.facelets[i].poly, BODY, 0)
    for (const i of visible) {
      const f = puzzle.facelets[i], id = state[i]
      const lit = 0.8 + 0.24 * Math.max(0, dot(toCamera(place(f.normal), view), LIGHT))
      const base = o.mask && !o.mask.has(id) ? (o.muted ?? '#555b67') : stickerColor(puzzle, puzzle.facelets[id].face)
      const points = fill(inset(f, puzzle.size), shade(base, lit), f.poly.length === 3 ? 0.13 : 0.16)
      hits.push({ facelet: i, points })
    }
  }

  if (!moving) { paint(null); return hits }
  const { turn } = moving
  const along = dot(eye, turn.axis)
  const layers = [...new Set(turn.layerOf)].map((layer) => {
    const zs = puzzle.pieces.filter((_, i) => turn.layerOf[i] === layer).map((p) => dot(p.center, turn.axis))
    return { layer, distance: Math.abs(along - zs.reduce((a, b) => a + b, 0) / zs.length) }
  })
  layers.sort((a, b) => b.distance - a.distance).forEach((l) => paint(l.layer))
  return hits
}

export function hitTest(hits: Hit[], x: number, y: number): number | null {
  for (let h = hits.length - 1; h >= 0; h--) {
    const p = hits[h].points
    let inside = false
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside
    }
    if (inside) return hits[h].facelet
  }
  return null
}

/** Planificação: pontos 2D de cada adesivo, em unidades arbitrárias, com y para baixo. */
export function netPolygons(p: Puzzle): { points: [number, number][] }[] {
  if (p.id === 'pyra') {
    const S = Math.sqrt(3) / 2
    // F no centro; L, R e D rebatidas pelas arestas de F.
    const at: Record<string, Record<string, [number, number]>> = {
      F: { U: [2, 0], L: [1, 2 * S], R: [3, 2 * S] }, L: { U: [2, 0], L: [1, 2 * S], B: [0, 0] },
      R: { U: [2, 0], R: [3, 2 * S], B: [4, 0] }, D: { L: [1, 2 * S], R: [3, 2 * S], B: [2, 4 * S] }
    }
    const names = ['U', 'L', 'R', 'B']
    const verts = names.map((_, i) => p.pieces.findIndex((x) => x.grid[i] === 2))
    const V = verts.map((i) => p.pieces[i].polys.flat().reduce((a, q) => (Math.hypot(...q) > Math.hypot(...a) ? q : a)))
    return p.facelets.map((f) => ({
      points: inset(f, 3).map((q) => {
        // Baricêntricas a partir da distância a cada face: o produto escalar é linear.
        const out: [number, number] = [0, 0]
        names.forEach((n, i) => {
          const pos = at[f.face][n]
          if (!pos) return
          const w = (dot(q, V[i]) / dot(V[i], V[i]) + 1 / 3) / (4 / 3)
          out[0] += pos[0] * w; out[1] += pos[1] * w
        })
        return [out[0] + (f.face === 'L' ? -0.08 : f.face === 'R' ? 0.08 : 0), out[1] + (f.face === 'D' ? 0.1 : 0)] as [number, number]
      })
    }))
  }
  const basis: Record<string, [number, number, V3, V3]> = {
    U: [1, 0, [1, 0, 0], [0, 0, 1]], L: [0, 1, [0, 0, 1], [0, -1, 0]], F: [1, 1, [1, 0, 0], [0, -1, 0]],
    R: [2, 1, [0, 0, -1], [0, -1, 0]], B: [3, 1, [-1, 0, 0], [0, -1, 0]], D: [1, 2, [1, 0, 0], [0, 0, -1]]
  }
  return p.facelets.map((f) => {
    const [cx, cy, r, d] = basis[f.face]
    return { points: inset(f, p.size).map((q) => [cx * 2.12 + 1 + dot(q, r), cy * 2.12 + 1 + dot(q, d)] as [number, number]) }
  })
}
