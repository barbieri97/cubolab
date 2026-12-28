import { articles222 } from './222'
import { articles333 } from './333'
import { articles444 } from './444'
import { articlesPyra } from './pyra'
import type { Article } from './types'

export { GOALS } from './goals'
export type { Article, Block, Goal } from './types'
export const ARTICLES: Article[] = [...articles222, ...articles333, ...articles444, ...articlesPyra]
