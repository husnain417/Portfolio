import { defineConfig } from 'vite'

// The public address, used by the share tags in index.html.
const SITE_URL = 'https://portfolio-beta-gold-26.vercel.app/'

export default defineConfig({
  plugins: [{ name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', SITE_URL) }],
})
