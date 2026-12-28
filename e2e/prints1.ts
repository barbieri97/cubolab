import { mkdirSync } from 'node:fs'
import { launch, register } from './helpers.ts'
mkdirSync('prints', { recursive: true })
const { app, page, errors } = await launch()
await page.waitForTimeout(3500)
await page.screenshot({ path: 'prints/01-cadastro.png' })
await register(page, 'Visitante')
await page.getByRole('link', { name: 'Embaralhador' }).click()
for (const [n, f] of [['2x2', '2x2'], ['3x3', '3x3'], ['4x4', '4x4'], ['Pirâmide', 'piramide']]) {
  await page.getByRole('button', { name: n, exact: true }).click()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: 'Novo embaralhamento' }).waitFor({ timeout: 60000 })
  await page.getByRole('button', { name: 'Ir ao final' }).click()
  if (n === '3x3' || n === 'Pirâmide') { await page.getByRole('button', { name: 'Voltar ao início' }).click(); await page.getByRole('button', { name: 'Tocar animação' }).click(); await page.waitForTimeout(1250) }
  await page.screenshot({ path: `prints/02-${f}.png` })
}
await page.getByRole('button', { name: 'Sair' }).click()
await page.waitForTimeout(500)
await page.screenshot({ path: 'prints/01-login.png' })
console.log('erros:', errors)
await app.close()
