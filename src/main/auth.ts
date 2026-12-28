import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { Result, User } from '@core/types'
import type { Store, UserRow } from './db'

const derive = (password: string, salt: Uint8Array): Promise<Buffer> =>
  new Promise((ok, fail) =>
    scrypt(password.normalize('NFKC'), salt, 64, { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }, (e, key) => (e ? fail(e) : ok(key)))
  )

const toUser = (row: UserRow): User => ({ name: row.name, createdAt: row.created_at })
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error })

export class Auth {
  private session: UserRow | null = null
  private failures = new Map<string, { count: number; until: number }>()

  constructor(private store: Store) {}

  get userId(): number {
    if (!this.session) throw new Error('Sessão encerrada. Entre novamente.')
    return this.session.id
  }
  current(): User | null { return this.session && toUser(this.session) }
  logout(): void { this.session = null }

  async register(rawName: string, password: string): Promise<Result<User>> {
    const name = rawName.trim()
    if (name.length < 2 || name.length > 24) return fail('Use um nome de 2 a 24 caracteres.')
    if (password.length < 6 || password.length > 200) return fail('A senha precisa ter pelo menos 6 caracteres.')
    if (this.store.findUser(name)) return fail('Já existe um usuário com esse nome neste computador.')
    const salt = randomBytes(16)
    const hash = await derive(password, salt)
    if (this.store.findUser(name)) return fail('Já existe um usuário com esse nome neste computador.')
    this.session = this.store.createUser(name, salt, hash)
    return { ok: true, value: toUser(this.session) }
  }

  async login(rawName: string, password: string): Promise<Result<User>> {
    const name = rawName.trim()
    const key = name.toLowerCase()
    const block = this.failures.get(key)
    if (block && block.until > Date.now()) return fail(`Muitas tentativas. Aguarde ${Math.ceil((block.until - Date.now()) / 1000)} s.`)
    const row = this.store.findUser(name)
    const hash = await derive(password.slice(0, 200), row?.salt ?? new Uint8Array(16))
    if (!row || !timingSafeEqual(hash, row.hash)) {
      const count = (block?.count ?? 0) + 1
      this.failures.set(key, { count, until: count >= 5 ? Date.now() + Math.min(300, 2 ** (count - 2)) * 1000 : 0 })
      return fail('Usuário ou senha incorretos.')
    }
    this.failures.delete(key)
    this.session = row
    return { ok: true, value: toUser(row) }
  }

  async changePassword(current: string, next: string): Promise<Result<null>> {
    const row = this.store.findUser(this.session?.name ?? '')
    if (!row) return fail('Sessão encerrada. Entre novamente.')
    if (next.length < 6 || next.length > 200) return fail('A nova senha precisa ter pelo menos 6 caracteres.')
    if (!timingSafeEqual(await derive(current.slice(0, 200), row.salt), row.hash)) return fail('A senha atual está incorreta.')
    const salt = randomBytes(16)
    this.store.setPassword(row.id, salt, await derive(next, salt))
    return { ok: true, value: null }
  }
}
