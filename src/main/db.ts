import { DatabaseSync } from 'node:sqlite'
import { DEFAULT_SETTINGS, type NewSolve, type Penalty, type Settings, type Solve } from '@core/types'

const MIGRATIONS = [
  `CREATE TABLE users (
     id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE,
     salt BLOB NOT NULL, hash BLOB NOT NULL, created_at INTEGER NOT NULL, settings TEXT NOT NULL DEFAULT '{}');
   CREATE TABLE solves (
     id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     puzzle TEXT NOT NULL, mode TEXT NOT NULL, time_ms INTEGER NOT NULL, penalty TEXT NOT NULL,
     scramble TEXT NOT NULL, created_at INTEGER NOT NULL, deleted_at INTEGER);
   CREATE INDEX solves_user ON solves(user_id, puzzle, created_at);
   CREATE TABLE goals (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     goal_id TEXT NOT NULL, done_at INTEGER NOT NULL, PRIMARY KEY (user_id, goal_id));`
]

export interface UserRow { id: number; name: string; salt: Uint8Array; hash: Uint8Array; created_at: number }

/** Toda consulta a dados pessoais recebe o userId da sessão mantida no processo principal. */
export class Store {
  private db: DatabaseSync

  constructor(path: string) {
    this.db = new DatabaseSync(path)
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')
    const version = (this.db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version
    for (let v = version; v < MIGRATIONS.length; v++) {
      this.db.exec(`BEGIN; ${MIGRATIONS[v]} PRAGMA user_version = ${v + 1}; COMMIT;`)
    }
    // O "desfazer" só vale durante a sessão: o que ficou excluído sai de vez na abertura seguinte.
    this.db.exec('DELETE FROM solves WHERE deleted_at IS NOT NULL')
  }

  close(): void { this.db.close() }

  userNames(): string[] {
    return (this.db.prepare('SELECT name FROM users ORDER BY name').all() as { name: string }[]).map((r) => r.name)
  }
  findUser(name: string): UserRow | undefined {
    return this.db.prepare('SELECT * FROM users WHERE name = ?').get(name) as unknown as UserRow | undefined
  }
  createUser(name: string, salt: Uint8Array, hash: Uint8Array): UserRow {
    this.db.prepare('INSERT INTO users (name, salt, hash, created_at) VALUES (?, ?, ?, ?)').run(name, salt, hash, Date.now())
    return this.findUser(name)!
  }
  setPassword(userId: number, salt: Uint8Array, hash: Uint8Array): void {
    this.db.prepare('UPDATE users SET salt = ?, hash = ? WHERE id = ?').run(salt, hash, userId)
  }

  solves(userId: number): Solve[] {
    return this.db.prepare(
      `SELECT id, puzzle, mode, time_ms AS timeMs, penalty, scramble, created_at AS createdAt
       FROM solves WHERE user_id = ? AND deleted_at IS NULL ORDER BY created_at, id`
    ).all(userId) as unknown as Solve[]
  }
  addSolve(userId: number, s: NewSolve): Solve {
    const createdAt = Date.now()
    const r = this.db.prepare(
      'INSERT INTO solves (user_id, puzzle, mode, time_ms, penalty, scramble, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(userId, s.puzzle, s.mode, Math.round(s.timeMs), s.penalty, s.scramble, createdAt)
    return { ...s, timeMs: Math.round(s.timeMs), id: Number(r.lastInsertRowid), createdAt }
  }
  setPenalty(userId: number, id: number, penalty: Penalty): void {
    this.db.prepare('UPDATE solves SET penalty = ? WHERE id = ? AND user_id = ?').run(penalty, id, userId)
  }
  setDeleted(userId: number, ids: number[], deleted: boolean): void {
    const stmt = this.db.prepare('UPDATE solves SET deleted_at = ? WHERE id = ? AND user_id = ?')
    this.db.exec('BEGIN')
    for (const id of ids) stmt.run(deleted ? Date.now() : null, id, userId)
    this.db.exec('COMMIT')
  }

  goals(userId: number): string[] {
    return (this.db.prepare('SELECT goal_id FROM goals WHERE user_id = ?').all(userId) as { goal_id: string }[]).map((r) => r.goal_id)
  }
  setGoal(userId: number, goalId: string, done: boolean): void {
    if (done) this.db.prepare('INSERT OR IGNORE INTO goals VALUES (?, ?, ?)').run(userId, goalId, Date.now())
    else this.db.prepare('DELETE FROM goals WHERE user_id = ? AND goal_id = ?').run(userId, goalId)
  }

  settings(userId: number): Settings {
    const row = this.db.prepare('SELECT settings FROM users WHERE id = ?').get(userId) as { settings: string }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(row.settings) }
  }
  setSettings(userId: number, s: Settings): void {
    this.db.prepare('UPDATE users SET settings = ? WHERE id = ?').run(JSON.stringify(s), userId)
  }
}
