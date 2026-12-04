import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { publicPaths } from './src/data/public-paths'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'static-route-entries',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        const entry = bundle['index.html']
        if (entry?.type !== 'asset') this.error('Missing built index.html')

        for (const path of publicPaths) {
          if (path === '/') continue
          this.emitFile({ type: 'asset', fileName: path.slice(1) + '/index.html', source: entry.source })
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: entry.source })
      },
    },
  ],
})
