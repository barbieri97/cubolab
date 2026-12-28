import { applyAlg, getPuzzle, solvedState, type State } from './puzzle'
import type { PuzzleId } from './types'

export type MaskName = 'cross' | 'firstLayer' | 'f2l' | 'noTopCorners' | 'topColor' | 'centers' | 'edges' | 'tips' | 'pyraCenters' | 'pyraBase'

/** Ids de adesivos destacados. No cubo os estudos usam branco embaixo (face U original) e amarelo em cima (D). */
export function maskFor(id: PuzzleId, name?: MaskName): Set<number> | null {
  if (!name) return null
  const p = getPuzzle(id), n = p.size
  const inner = (g: number): boolean => g > 0 && g < n - 1
  const keep = (i: number): boolean => {
    const f = p.facelets[i], piece = p.pieces[f.piece], g = piece.grid
    if (id === 'pyra') {
      const tip = g.includes(2), edge = !tip && g.filter(Boolean).length === 2, center = !tip && !edge
      if (name === 'tips') return tip || center
      if (name === 'pyraCenters') return tip || center
      return tip || center || !g[0] // pyraBase: arestas sem o vértice de cima
    }
    const white = g[1] === n - 1, yellow = g[1] === 0
    const mids = g.filter(inner).length // 0 canto, 1 meio, 2 centro
    switch (name) {
      case 'cross': return mids === 2 || (white && mids === 1)
      case 'firstLayer': return mids === 2 || white
      case 'f2l': return mids === 2 || !yellow
      case 'noTopCorners': return !(yellow && mids === 0)
      case 'topColor': return f.face === 'D'
      case 'centers': return mids === 2
      case 'edges': return mids >= 1
      default: return true
    }
  }
  return new Set(p.facelets.flatMap((_, i) => (keep(i) ? [i] : [])))
}

/** Descreve o canto e o meio do encaixe da frente/direita, lendo o próprio estado. */
export function describeF2L(state: State): string {
  const p = getPuzzle('333')
  const home = applyAlg(p, solvedState(p), 'z2')
  const side: Record<string, string> = { U: 'cima', F: 'frente', R: 'direita', L: 'esquerda', B: 'trás', D: 'baixo' }
  const find = (id: number) => { const i = state.indexOf(id); return { face: p.facelets[i].face, grid: p.pieces[p.facelets[i].piece].grid, home: home.indexOf(id) === i } }
  const at = (grid: number[]) => p.facelets.flatMap((f, i) => (p.pieces[f.piece].grid.join() === grid.join() ? [{ id: home[i], face: f.face }] : []))
  const where = (g: number[]): string => [g[2] === 2 ? 'na frente' : g[2] === 0 ? 'atrás' : '', g[0] === 2 ? 'à direita' : g[0] === 0 ? 'à esquerda' : ''].filter(Boolean).join(', ')
  const corner = at([2, 0, 2]), edge = at([2, 1, 2])
  const c = find(corner.find((f) => f.face === 'D')!.id), e = find(edge.find((f) => f.face === 'F')!.id)
  const cornerText = c.home ? 'Canto no lugar' : c.grid[1] === 0 ? `Canto no encaixe, branco para ${side[c.face]}` : `Canto em cima (${where(c.grid)}), branco para ${side[c.face]}`
  const edgeText = e.home ? 'meio no lugar' : e.grid[1] === 1 ? 'meio no encaixe, virado' : `meio em cima (${where(e.grid)}), ${e.face === 'U' ? 'verde' : 'lateral'} para cima`
  return `${cornerText}; ${edgeText.replace('lateral para cima', 'laranja para cima')}.`
}
