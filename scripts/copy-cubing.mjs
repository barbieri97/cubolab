// Empacota o gerador de embaralhamentos do cubing.js (MPL-2.0, sem modificações) à parte do app:
// ele cria um Web Worker por URL relativa, então os dois arquivos de entrada precisam ficar na mesma pasta.
import { rmSync, writeFileSync } from 'node:fs'
import { rolldown } from 'rolldown'

const lib = 'node_modules/cubing/dist/lib/cubing'
const dir = 'src/renderer/public/vendor/cubing'
rmSync(dir, { recursive: true, force: true })
const bundle = await rolldown({
  input: { scramble: `${lib}/scramble/index.js`, 'search-worker-entry': `${lib}/chunks/search-worker-entry.js` },
  platform: 'browser',
  external: [/^node:/, 'worker_threads'],
  logLevel: 'silent'
})
await bundle.write({ dir, format: 'esm', entryFileNames: '[name].js', chunkFileNames: '[name]-[hash].js', minify: true })
writeFileSync(`${dir}/LICENSE.txt`, `Gerado a partir de cubing.js, sem modificações.
Código-fonte: https://github.com/cubing/cubing.js
Licença: Mozilla Public License 2.0 (https://www.mozilla.org/MPL/2.0/) ou GPL-3.0-or-later.
Inclui random-uint-below (Unlicense).
`)
console.log('cubing.js empacotado em', dir)
