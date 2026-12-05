import { defineConfig } from 'vite'

// GitHub Pages resolves directory entries. Disable Vite's catch-all index rewrite.
export default defineConfig({ base: '/Altofi/', appType: 'mpa' })
