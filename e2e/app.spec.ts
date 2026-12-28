import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { invertToken } from '../src/core/puzzle.ts'
import { launch, login, open, register } from './helpers.ts'

const solves = (page: Page) => page.evaluate(() => window.cubolab.solves.list())
const scrambleReady = (page: Page) => expect(page.getByLabel('Embaralhamento', { exact: true })).not.toHaveText('…', { timeout: 40_000 })
const space = async (page: Page, hold = 60) => { await page.keyboard.down('Space'); await page.waitForTimeout(hold); await page.keyboard.up('Space') }

test('contas separam os dados e protegem o acesso', async () => {
  const s = await launch(), { page, app } = s
  await expect(page.evaluate(() => window.cubolab.solves.list())).rejects.toThrow()
  await register(page, 'Ana')
  await scrambleReady(page)
  await space(page); await page.waitForTimeout(300); await space(page)
  await expect.poll(async () => (await solves(page)).length).toBe(1)
  const id = (await solves(page))[0].id

  await page.getByRole('button', { name: 'Sair' }).click()
  await register(page, 'Bia')
  expect(await solves(page)).toEqual([])
  await page.evaluate((x) => window.cubolab.solves.remove([x]), id)
  await page.evaluate((x) => window.cubolab.solves.setPenalty(x, 'dnf'), id)

  await page.getByRole('button', { name: 'Sair' }).click()
  await login(page, 'Ana', 'senha-errada')
  await expect(page.getByRole('alert')).toBeVisible()
  await login(page, 'Ana')
  await page.waitForSelector('nav')
  const mine = await solves(page)
  expect(mine).toHaveLength(1)
  expect(mine[0].penalty).toBe('none')
  await app.close()
})

test('cronômetro usa o instante exato das teclas', async () => {
  const { page, app } = await launch()
  await register(page, 'Ana')
  await scrambleReady(page)
  await page.evaluate(() => {
    const log: [string, number, boolean][] = []
    ;(window as any).teclas = log
    for (const t of ['keydown', 'keyup']) addEventListener(t, (e) => { if ((e as KeyboardEvent).code === 'Space') log.push([t, e.timeStamp, (e as KeyboardEvent).repeat]) }, true)
  })
  const clock = page.locator('.timer')
  await page.keyboard.down('Space')
  await expect(clock).toHaveClass(/armed/)
  await page.keyboard.down('Space') // repetição automática do teclado: não pode iniciar nem parar
  await expect(clock).toHaveClass(/armed/)
  await page.keyboard.up('Space')
  await expect(clock).toHaveClass(/running/)
  await page.waitForTimeout(900)
  await page.keyboard.down('Space') // para ao apertar, não ao soltar
  await expect(clock).toHaveClass(/idle/)
  await page.waitForTimeout(400)
  await page.keyboard.up('Space')
  await page.waitForTimeout(200)
  await expect(clock).toHaveClass(/idle/) // a barra que parou não recomeça
  const log = await page.evaluate(() => (window as any).teclas as [string, number, boolean][])
  const start = log.find((l) => l[0] === 'keyup')![1], stop = log.filter((l) => l[0] === 'keydown' && !l[2]).at(-1)![1]
  const [solve] = await solves(page)
  expect(Math.abs(solve.timeMs - (stop - start))).toBeLessThan(1)
  expect(solve.scramble.split(' ').length).toBeGreaterThan(10)

  // Esc desarma sem registrar nada
  await scrambleReady(page)
  await page.keyboard.down('Space'); await page.keyboard.press('Escape'); await page.keyboard.up('Space')
  await expect(clock).toHaveClass(/idle/)
  expect(await solves(page)).toHaveLength(1)
  await app.close()
})

test('inspeção soma +2 depois de 15 s', async () => {
  const { page, app } = await launch()
  await register(page, 'Ana')
  await page.getByLabel('Inspeção de 15 s').check()
  await scrambleReady(page)
  await space(page)
  await expect(page.locator('.timer')).toHaveClass(/inspecting/)
  await page.waitForTimeout(15_300)
  await space(page)
  await expect(page.locator('.timer')).toHaveClass(/running/)
  await page.waitForTimeout(300); await space(page)
  await expect.poll(async () => (await solves(page))[0]?.penalty).toBe('plus2')
  await app.close()
})

test('apagar, desfazer, penalidade e persistência', async () => {
  const s = await open(), { page } = s
  await page.getByRole('link', { name: 'Histórico' }).click()
  const count = async () => (await solves(page)).filter((x) => x.puzzle === '333').length
  expect(await count()).toBe(120)
  await page.getByRole('button', { name: 'Fora do padrão (2)' }).click()
  await expect(page.getByText('rápido demais?')).toBeVisible()
  await expect(page.getByText('lento demais?')).toBeVisible()
  await page.getByLabel('Selecionar todos').check()
  await page.getByRole('button', { name: 'Apagar selecionados (2)' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Apagar' }).click()
  await expect.poll(count).toBe(118)
  await page.getByRole('button', { name: 'Desfazer' }).click()
  await expect.poll(count).toBe(120)
  await page.getByRole('button', { name: 'Fora do padrão (2)' }).click()
  await page.getByRole('row').nth(1).getByRole('button', { name: 'Apagar' }).click()
  await expect.poll(count).toBe(119)
  await page.getByRole('row').nth(1).getByRole('button', { name: 'DNF' }).click()
  await expect(page.getByRole('row').nth(1).locator('strong')).toHaveText('DNF')
  await page.getByRole('link', { name: 'Metas e nível' }).click()
  await page.getByRole('checkbox', { name: 'Leio a notação sem consultar' }).check()
  await s.app.close()

  const again = await launch(s.data)
  await login(again.page, 'Visitante')
  await again.page.waitForSelector('nav')
  const list = (await solves(again.page)).filter((x) => x.puzzle === '333')
  expect(list).toHaveLength(119)
  expect(list.at(-1)!.penalty).toBe('dnf')
  await again.page.getByRole('link', { name: 'Metas e nível' }).click()
  await expect(again.page.getByRole('checkbox', { name: 'Leio a notação sem consultar' })).toBeChecked()
  await again.app.close()
})

test('arte sai em PNG no tamanho do Instagram', async () => {
  const { page, app, data } = await open()
  await page.getByRole('link', { name: 'Criar arte' }).click()
  for (const [format, w, h] of [['Feed 4:5', 1080, 1350], ['Story 9:16', 1080, 1920]] as const) {
    await page.getByRole('button', { name: format }).click()
    const file = join(data, `arte-${h}.png`)
    await app.evaluate(({ dialog }, filePath) => { dialog.showSaveDialog = (async () => ({ canceled: false, filePath })) as never }, file)
    await page.getByRole('button', { name: 'Salvar imagem' }).click()
    await expect(page.getByText('Imagem salva.').last()).toBeVisible()
    const png = readFileSync(file)
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([w, h])
  }
  // Só no CI, para não apagar o que a pessoa tem na área de transferência.
  if (process.env.CI && process.platform !== 'linux') {
    await page.getByRole('button', { name: 'Copiar' }).click()
    await expect(page.getByText('Imagem copiada. É só colar.')).toBeVisible()
  }
  await app.close()
})

test('cubo virtual: embaralhar, desfazer, arrastar e resolver', async () => {
  const { page, app } = await launch()
  await register(page, 'Ana')
  await page.getByRole('link', { name: 'Cubo virtual' }).click()
  const canvas = page.locator('.stage canvas'), box = (await canvas.boundingBox())!
  const x = box.x + box.width * 0.6, y = box.y + box.height * 0.5
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 110, { steps: 8 }); await page.mouse.up()
  await expect(page.getByText('1 movimentos')).toBeVisible()
  await page.getByRole('button', { name: 'Reiniciar' }).click()

  await page.getByRole('button', { name: 'Embaralhar' }).click()
  const text = page.locator('aside p.mono')
  await expect(text).toBeVisible({ timeout: 40_000 })
  const scramble = (await text.textContent())!.trim().split(/\s+/)
  await page.keyboard.press('r'); await page.waitForTimeout(250); await page.getByRole('button', { name: 'Desfazer' }).click()
  for (const token of scramble.reverse().map(invertToken)) {
    for (let i = token.includes('2') ? 2 : 1; i--;) await page.keyboard.press(token.endsWith("'") && !token.includes('2') ? `Shift+${token[0]}` : token[0].toLowerCase())
  }
  await expect(page.getByText('Resolvido. Embaralhe para tentar de novo.')).toBeVisible()
  const list = await solves(page)
  expect(list).toHaveLength(1)
  expect(list[0]).toMatchObject({ mode: 'virtual', puzzle: '333' })
  await page.getByRole('link', { name: 'Cronômetro' }).click()
  await expect(page.getByText('Embaralhe o cubo como indicado')).toBeVisible()
  await app.close()
})

test('todas as telas e artigos abrem sem erro', async () => {
  const { page, app, errors } = await open()
  for (const n of ['Embaralhador', 'Desempenho', 'Estudos']) {
    await page.getByRole('link', { name: n, exact: true }).click()
    for (const p of ['2x2', '4x4', 'Pirâmide', '3x3']) { await page.getByRole('button', { name: p, exact: true }).click(); await page.waitForTimeout(120) }
  }
  let opened = 0
  for (const p of ['2x2', '3x3', '4x4', 'Pirâmide']) {
    await page.getByRole('link', { name: 'Estudos', exact: true }).click()
    await page.getByRole('button', { name: p, exact: true }).click()
    const urls = await page.locator('main a[href*="/estudos/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')!))
    for (const u of urls) {
      await page.evaluate((h) => { location.hash = h.replace(/^.*#/, '') }, u)
      await expect(page.locator('main h1')).toBeVisible(); await page.waitForTimeout(120); opened++
    }
  }
  expect(opened).toBe(30)
  expect(errors.filter((e) => !/ScrambleForEvent|Scramble:|Scramble \(/.test(e))).toEqual([])
  await app.close()
})
