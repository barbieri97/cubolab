// Teste local da atualização no Windows: uma versão antiga instalada encontra, baixa e instala a nova.
// Uso: node --experimental-strip-types scripts/testar-atualizacao.ts <CuboLab.exe instalado> <pasta com latest.yml> <pasta de prints>
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { basename, dirname, join } from 'node:path'

const [exe, feed, prints] = process.argv.slice(2)
process.env.CUBOLAB_EXE = exe
const { launch, register, newData } = await import('../e2e/helpers.ts')
const server = createServer((req, res) => {
  const file = join(feed, basename(new URL(req.url!, 'http://x').pathname))
  if (!existsSync(file)) { res.writeHead(404).end(); return }
  const size = statSync(file).size, range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '')
  const start = range ? Number(range[1]) : 0, end = range?.[2] ? Number(range[2]) : size - 1
  res.writeHead(range ? 206 : 200, { 'content-length': end - start + 1, 'accept-ranges': 'bytes', ...(range && { 'content-range': `bytes ${start}-${end}/${size}` }) })
  createReadStream(file, { start, end }).pipe(res)
}).listen(0, '127.0.0.1')
await new Promise((r) => server.once('listening', r))
const { port } = server.address() as { port: number }
writeFileSync(join(dirname(exe), 'resources/app-update.yml'), `provider: generic\nurl: http://127.0.0.1:${port}\nupdaterCacheDirName: cubolab-teste-updater\n`)

const data = newData(), s = await launch(data)
console.log('versão instalada:', await s.page.evaluate(() => window.cubolab.updates.version()))
await register(s.page, 'Visitante')
await s.page.getByText(/Versão .* disponível/).waitFor({ timeout: 20_000 })
await s.page.waitForTimeout(1500)
await s.page.screenshot({ path: join(prints, '15-atualizacao.png') })
await s.page.getByRole('button', { name: 'Baixar atualização' }).click()
await s.page.getByText(/Versão .* pronta/).waitFor({ timeout: 90_000 })
await s.page.screenshot({ path: join(prints, '15-pronta.png') })
console.log('aviso:', await s.page.locator('.update').innerText())
const closed = new Promise((r) => s.app.once('close', r))
await s.page.getByRole('button', { name: 'Reiniciar e atualizar' }).click()
await closed
server.close()
console.log('app fechou para instalar; dados em', data)
