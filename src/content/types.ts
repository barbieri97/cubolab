import type { MaskName } from '@core/masks'
import type { Level, PuzzleId } from '@core/types'
import type { Alg } from './algs'

export type Block =
  | { t: 'p' | 'h' | 'tip' | 'warn' | 'practice'; text: string }
  | { t: 'list' | 'steps'; items: string[] }
  /** from "case": começa no caso que o algoritmo resolve; "solved": começa no cubo montado */
  | { t: 'demo'; title: string; text?: string; alg: string; from: 'case' | 'solved'; mask?: MaskName }
  | { t: 'cases'; style: 'oll' | 'pll' | '3d'; cases: Alg[]; mask?: MaskName; describe?: 'f2l' }
  | { t: 'table'; head: string[]; rows: string[][] }

export interface Article {
  id: string; puzzle: PuzzleId; level: Level; title: string; summary: string; minutes: number
  blocks: Block[]; links: { name: string; url: string }[]
}
export interface Goal { id: string; puzzle: PuzzleId; level: Level; text: string; article?: string }

export const p = (text: string): Block => ({ t: 'p', text })
export const h = (text: string): Block => ({ t: 'h', text })
export const tip = (text: string): Block => ({ t: 'tip', text })
export const warn = (text: string): Block => ({ t: 'warn', text })
export const practice = (text: string): Block => ({ t: 'practice', text })
export const list = (...items: string[]): Block => ({ t: 'list', items })
export const steps = (...items: string[]): Block => ({ t: 'steps', items })
export const demo = (title: string, alg: string, text?: string, mask?: MaskName): Block => ({ t: 'demo', title, alg, text, from: 'case', mask })
export const move = (title: string, alg: string, text?: string, mask?: MaskName): Block => ({ t: 'demo', title, alg, text, from: 'solved', mask })
export const cases = (style: 'oll' | 'pll' | '3d', list: Alg[], extra: { mask?: MaskName; describe?: 'f2l' } = {}): Block => ({ t: 'cases', style, cases: list, ...extra })
export const table = (head: string[], ...rows: string[][]): Block => ({ t: 'table', head, rows })

export const LINKS = {
  wca: { name: 'Regulamento da WCA', url: 'https://www.worldcubeassociation.org/regulations/full' },
  f2l: { name: 'J Perm: F2L', url: 'https://jperm.net/3x3/cfop/f2l' },
  oll: { name: 'J Perm: lista de OLL', url: 'https://jperm.net/algs/oll' }, pll: { name: 'J Perm: lista de PLL', url: 'https://jperm.net/algs/pll' },
  ll: { name: 'J Perm: última camada do CFOP', url: 'https://jperm.net/3x3/cfop/ll' }, four: { name: 'J Perm: 4x4', url: 'https://jperm.net/4x4' },
  fourFast: { name: 'J Perm: como ficar rápido no 4x4', url: 'https://jperm.net/4x4/faster' },
  yau: { name: 'Speedsolving Wiki: método Yau', url: 'https://www.speedsolving.com/wiki/index.php/Yau_method' },
  parity: { name: 'Speedsolving Wiki: paridades do 4x4', url: 'https://www.speedsolving.com/wiki/index.php/4x4x4_Parity_Algorithms' },
  ortega: { name: 'Speedsolving Wiki: Ortega', url: 'https://www.speedsolving.com/wiki/index.php/Ortega_method' },
  eg: { name: 'Speedsolving Wiki: EG', url: 'https://www.speedsolving.com/wiki/index.php/EG_method' }, cll: { name: 'J Perm: treino de CLL', url: 'https://jperm.net/algs/2x2/cll' },
  pyra: { name: 'Speedsolving Wiki: métodos de Pyraminx', url: 'https://www.speedsolving.com/wiki/index.php/Pyraminx_methods' },
  pyraAdv: { name: 'ZeroPlay: Pyraminx avançado', url: 'https://zeroplay.io/docs/rubik/tutorials/pyraminx-advanced' }
}
