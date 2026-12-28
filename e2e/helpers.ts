import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron as electron, type ElectronApplication, type Page } from '@playwright/test'

export const newData = (): string => mkdtempSync(join(tmpdir(), 'cubolab-e2e-'))
export async function launch(data = newData()): Promise<{ app: ElectronApplication; page: Page; data: string; errors: string[] }> {
  // CUBOLAB_EXE testa o app já empacotado; sem ele, a compilação local em out/.
  const exe = process.env.CUBOLAB_EXE
  const args = exe ? [`--user-data-dir=${data}`] : ['.']
  if (process.env.CI && process.platform === 'linux') args.push('--no-sandbox')
  const app = await electron.launch({ executablePath: exe, args, env: { ...process.env, CUBOLAB_DATA: data } as Record<string, string> })
  const page = await app.firstWindow()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()) })
  await page.waitForSelector('form, nav')
  return { app, page, data, errors }
}
export async function register(page: Page, name: string, password = 'senha-de-teste'): Promise<void> {
  if (await page.getByRole('heading', { name: 'Entre para treinar' }).isVisible()) await page.getByRole('button', { name: 'Criar conta' }).click()
  await page.getByLabel('Usuário').fill(name)
  await page.getByLabel('Senha', { exact: true }).fill(password)
  await page.getByLabel('Repita a senha').fill(password)
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await page.waitForSelector('nav')
}

export async function login(page: Page, name: string, password = 'senha-de-teste'): Promise<void> {
  await page.getByLabel('Usuário').fill(name)
  await page.getByLabel('Senha', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}
/** Abre o app já logado, com dados de demonstração num banco temporário. */
export async function open(): ReturnType<typeof launch> {
  const first = await launch()
  await register(first.page, 'Visitante')
  await first.app.close()
  await seed(first.data, 'Visitante')
  const s = await launch(first.data)
  await login(s.page, 'Visitante')
  await s.page.waitForSelector('nav')
  return s
}

/** Preenche um banco temporário com uma evolução plausível, só para testes e prints. */
export async function seed(data: string, name: string): Promise<void> {
  const { DatabaseSync } = await import('node:sqlite')
  const { randomMoves } = await import('../src/core/scramble.ts')
  const db = new DatabaseSync(join(data, 'cubolab.db'))
  const { id } = db.prepare('SELECT id FROM users WHERE name = ?').get(name) as { id: number }
  const add = db.prepare("INSERT INTO solves (user_id, puzzle, mode, time_ms, penalty, scramble, created_at) VALUES (?, ?, 'physical', ?, ?, ?, ?)")
  let r = 7
  const rnd = (): number => (r = (r * 16807) % 2147483647) / 2147483647
  for (const [puzzle, from, to, n] of [['222', 19000, 8200, 45], ['333', 74000, 31000, 120], ['444', 260000, 142000, 32], ['pyra', 21000, 9500, 40]] as const) {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), base = to + (from - to) * Math.exp(-2.6 * k)
      let t = base * (0.86 + rnd() * 0.3)
      if (puzzle === '333' && i === 88) t = 4200
      if (puzzle === '333' && i === 101) t = 148000
      add.run(id, puzzle, Math.round(t), i === 60 ? 'dnf' : i % 37 === 20 ? 'plus2' : 'none', randomMoves(puzzle), Date.now() - (n - i) * 60 * 864e5 / n)
    }
  }
  db.close()
}
