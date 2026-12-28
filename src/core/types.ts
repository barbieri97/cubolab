export type PuzzleId = '222' | '333' | '444' | 'pyra'
export type Level = 'iniciante' | 'intermediario' | 'avancado'
export type Penalty = 'none' | 'plus2' | 'dnf'
export type SolveMode = 'physical' | 'virtual'

export const PUZZLES: { id: PuzzleId; name: string; short: string }[] = [
  { id: '222', name: 'Cubo 2x2', short: '2x2' },
  { id: '333', name: 'Cubo 3x3', short: '3x3' },
  { id: '444', name: 'Cubo 4x4', short: '4x4' },
  { id: 'pyra', name: 'Pirâmide', short: 'Pirâmide' }
]
export const puzzleName = (id: PuzzleId): string => PUZZLES.find((p) => p.id === id)!.name

/** "no Cubo 3x3", "na Pirâmide" */
export const onPuzzle = (id: PuzzleId): string => `${id === 'pyra' ? 'na' : 'no'} ${puzzleName(id).toLowerCase()}`

export const LEVELS: { id: Level; name: string }[] = [
  { id: 'iniciante', name: 'Iniciante' },
  { id: 'intermediario', name: 'Intermediário' },
  { id: 'avancado', name: 'Avançado' }
]
export const levelName = (id: Level): string => LEVELS.find((l) => l.id === id)!.name

export interface Solve {
  id: number
  puzzle: PuzzleId
  mode: SolveMode
  timeMs: number
  penalty: Penalty
  scramble: string
  createdAt: number
}
export type NewSolve = Omit<Solve, 'id' | 'createdAt'>

export interface Settings {
  theme: 'dark' | 'light'
  inspection: boolean
  decimals: 2 | 3
  hideTime: boolean
}
export const DEFAULT_SETTINGS: Settings = { theme: 'dark', inspection: false, decimals: 2, hideTime: false }

export interface User { name: string; createdAt: number }
export type Result<T> = { ok: true; value: T } | { ok: false; error: string }

export type UpdateState =
  | { status: 'idle' | 'checking' | 'current' | 'dev' }
  | { status: 'available'; version: string; manual: boolean }
  | { status: 'downloading'; version: string; percent: number }
  | { status: 'ready'; version: string }
  | { status: 'error'; message: string }

export interface Api {
  auth: {
    current(): Promise<User | null>
    names(): Promise<string[]>
    register(name: string, password: string): Promise<Result<User>>
    login(name: string, password: string): Promise<Result<User>>
    logout(): Promise<void>
    changePassword(current: string, next: string): Promise<Result<null>>
  }
  solves: {
    list(): Promise<Solve[]>
    add(solve: NewSolve): Promise<Solve>
    setPenalty(id: number, penalty: Penalty): Promise<void>
    remove(ids: number[]): Promise<void>
    restore(ids: number[]): Promise<void>
  }
  goals: { list(): Promise<string[]>; set(id: string, done: boolean): Promise<void> }
  settings: { get(): Promise<Settings>; set(settings: Settings): Promise<void> }
  image: { save(png: Uint8Array, name: string): Promise<string | null>; copy(png: Uint8Array): Promise<void> }
  updates: {
    version(): Promise<string>
    state(): Promise<UpdateState>
    check(): Promise<void>
    download(): Promise<void>
    install(): Promise<void>
    onChange(cb: (s: UpdateState) => void): () => void
  }
  openExternal(url: string): Promise<void>
}
