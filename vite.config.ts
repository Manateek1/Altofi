import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { publicPaths } from './src/data/public-paths'

const siteUrl = new URL((process.env.SITE_URL || 'https://manateek1.github.io/Altofi').replace(/\/+$/, '') + '/')

export default defineConfig({
  define: {
    'import.meta.env.VITE_SHARE_IMAGE': JSON.stringify(new URL('social-preview.png', siteUrl).href),
  },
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
        const entries = publicPaths.map((path) => {
          const url = new URL(path === '/' ? '' : path.slice(1) + '/', siteUrl)
          return `  <url><loc>${url.href}</loc></url>`
        })
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...entries,
            '</urlset>',
            '',
          ].join('\n'),
        })
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', siteUrl).href}\n`,
        })
      },
    },
  ],
})
