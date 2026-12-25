/* Which layers each project really uses, and with what. Bottom to top. */
export const LAYERS = ['data', 'backend', 'cloud', 'web', 'mobile']
export const NAMES = { ai: 'AI', mobile: 'Mobile', web: 'Web', cloud: 'Cloud', backend: 'Backend', data: 'Data' }
export const ALL = {
  ai: 'Agents, MCP, LangGraph',
  mobile: 'React Native',
  web: 'React, Next.js',
  cloud: 'Docker, AWS',
  backend: 'Node.js, FastAPI',
  data: 'PostgreSQL, MongoDB, Redis',
}
export const P = {
  millos: { n: 'MillOS', ai: 'Agent harness', web: 'Interface work', backend: 'System audits' },
  release: {
    n: 'Release Readiness Agent',
    ai: 'LangGraph, deepagents',
    web: 'Next.js',
    cloud: 'Docker',
    backend: 'FastAPI',
    data: 'Supabase',
  },
  olli: { n: 'Olli Insure', web: 'Next.js', backend: 'Node.js', data: 'PostgreSQL, PlanetScale' },
  wearism: {
    n: 'Wearism',
    ai: 'YOLOv11, PyTorch',
    mobile: 'React Native',
    backend: 'Fastify, FastAPI, Celery',
    data: 'PostgreSQL, MongoDB, Redis',
  },
  toolvio: { n: 'Toolvio', cloud: 'Docker Compose', backend: 'Node.js, Express', data: 'MongoDB, Redis' },
  clientos: { n: 'Client OS', web: 'Client and intake views', backend: 'Stripe, e-signing' },
  marketing: { n: 'Marketing MCP plugin', ai: 'MCP tools' },
  projectos: { n: 'Project OS', ai: 'MCP tools', web: 'Plane, browser extension' },
  smallweb: { n: 'The Small Web', web: 'Next.js', backend: 'NestJS', data: 'MongoDB' },
  limiter: { n: 'Rate limiter service', backend: 'C#, .NET', data: 'Redis, Lua' },
  steth: { n: 'Steth', web: 'Next.js, React', backend: 'Node.js, Express', data: 'MongoDB' },
  daad: { n: 'Daad', backend: 'Java, Spring Boot', data: 'PostgreSQL' },
  garment: { n: 'Garment extraction', ai: 'PyTorch, OpenCV, SCHP' },
}

/* One geometry for the WebGL scene, the SVG fallback and the labels. */
const half = 1.6
const gap = 1.42
const el = (25 * Math.PI) / 180
export const G = {
  half,
  thick: 0.2,
  gap,
  el,
  slide: 0.42,
  slot: 0.95,
  rad: 0.34,
  dw: half * Math.SQRT2,
  cos: Math.cos(el),
  sin: Math.sin(el),
  top: 4 * gap + 1.3,
  bot: -0.75,
}

/* world height to screen, y down */
export const py = (y) => -y * G.cos

const y0 = py(G.top) - G.dw * G.sin * 0.35
export const VB = { x0: -G.dw - 0.02, y0, h: py(G.bot) + G.dw * G.sin * 1.02 - y0 }
