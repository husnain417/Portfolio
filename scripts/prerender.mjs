// Puts the server-rendered markup and the font preloads into dist/index.html.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dist = new URL('../dist/', import.meta.url)
const server = new URL('server/', dist)
const page = new URL('index.html', dist)
const { render, caseIds } = await import(new URL('entry-server.js', server))

const assets = readdirSync(fileURLToPath(new URL('assets/', dist)))
const preloads = [400, 500, 600]
  .map((weight) => {
    const name = assets.find((f) => f.startsWith(`host-grotesk-latin-${weight}-normal`) && f.endsWith('.woff2'))
    if (!name) throw new Error(`no built font for weight ${weight}`)
    return `<link rel="preload" href="/assets/${name}" as="font" type="font/woff2" crossorigin>\n`
  })
  .join('')

let html = readFileSync(page, 'utf8')
for (const mark of ['<div id="root"></div>', '</head>', '/*CASE_IDS*/[]'])
  if (!html.includes(mark)) throw new Error(`index.html has no ${mark}`)
// Functions, so that a $ in the text is not read as a replacement pattern.
html = html.replace('<div id="root"></div>', () => `<div id="root">${render()}</div>`).replace('</head>', () => `${preloads}</head>`)
html = html.replace('/*CASE_IDS*/[]', () => JSON.stringify(caseIds))
writeFileSync(page, html)
rmSync(server, { recursive: true, force: true })
