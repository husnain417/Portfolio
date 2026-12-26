import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// The public address, used by the share tags in index.html.
const SITE_URL = 'https://portfolio-beta-gold-26.vercel.app/'

export default defineConfig({
  plugins: [
    {
      // The styles go into the page itself, so the first screen does not wait for a second file.
      name: 'inline-css',
      enforce: 'post',
      generateBundle(_, bundle) {
        const page = bundle['index.html']
        for (const file of Object.values(bundle)) {
          if (!file.fileName.endsWith('.css')) continue
          page.source = page.source.replace(new RegExp(`<link rel="stylesheet"[^>]*${file.fileName}">`), () => `<style>${file.source}</style>`)
          delete bundle[file.fileName]
        }
      },
    },
    {
      name: 'page',
      transformIndexHtml: (html) =>
        html.replaceAll('__SITE_URL__', SITE_URL).replace('<!-- opening.js -->', () => `<script>\n${readFileSync('src/opening.js', 'utf8')}</script>`),
    },
  ],
})
