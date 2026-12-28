import { resolve } from 'node:path'
import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

const alias = { '@core': resolve('src/core'), '@content': resolve('src/content'), '@': resolve('src/renderer/src') }

export default defineConfig({
  main: { resolve: { alias }, build: { rollupOptions: { input: resolve('src/main/index.ts') } } },
  preload: {
    resolve: { alias },
    build: { rollupOptions: { input: resolve('src/preload/index.ts'), output: { format: 'cjs', entryFileNames: 'index.cjs' } } }
  },
  renderer: {
    root: 'src/renderer',
    resolve: { alias },
    plugins: [vue()],
    build: { rollupOptions: { input: resolve('src/renderer/index.html') } }
  }
})
