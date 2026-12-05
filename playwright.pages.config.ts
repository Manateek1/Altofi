import { defineConfig } from '@playwright/test'

const port = Number(process.env.PLAYWRIGHT_PAGES_PORT || 4178)
const baseURL = `http://127.0.0.1:${port}/Altofi/`

export default defineConfig({
  testDir: './tests-pages',
  use: { baseURL },
  webServer: {
    command: `vite preview --config tests-pages/vite.config.ts --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
  },
})
