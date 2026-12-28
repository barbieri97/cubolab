import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
export default defineConfig({
  resolve: { alias: { '@core': resolve('src/core'), '@content': resolve('src/content') } },
  test: { include: ['tests/**/*.test.ts'] }
})
