import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The public address, used by the share tags in index.html.
const SITE_URL = 'https://portfolio-beta-gold-26.vercel.app/'

export default defineConfig({
  plugins: [react(), { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', SITE_URL) }],
})
