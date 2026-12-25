import { PICTURES } from './pictures'

/* `p` is the key into P in layers.js. */
export const SELECTED = [
  {
    p: 'millos',
    name: 'MillOS',
    when: '2026 to now',
    image: PICTURES.millos,
    what: 'An AI estimating workspace for millwork shops. It reads a bid package, measures the drawings and drafts the estimate for a person to check.',
    mine: 'Agent harness work, system audits, and fixes on the frontend and backend.',
    link: { href: 'https://millos.ai/', label: 'Visit millos.ai' },
  },
  {
    p: 'olli',
    name: 'Olli Insure',
    when: '2026',
    image: PICTURES.olli,
    lazy: true,
    what: 'Business insurance for people who work for themselves. They get a quote, buy the policy and pay in one place.',
    mine: 'Frontend and backend features, plus testing user flows and design accuracy.',
    link: { href: 'https://olli.insure', label: 'Visit olli.insure' },
  },
  {
    p: 'wearism',
    name: 'Wearism',
    when: '2025 to 2026',
    image: PICTURES.wearism,
    lazy: true,
    what: 'A fashion app that turns photos of your clothes into a digital wardrobe, then suggests outfits from what you already own.',
    mine: 'Backend APIs, async processing, marketplace and social features, connected to the React Native app.',
    link: { href: 'https://www.thewearism.com', label: 'Visit thewearism.com' },
  },
  {
    p: 'toolvio',
    name: 'Toolvio',
    when: '2025',
    app: true,
    under: "Concept screens for the technician's app.",
    what: 'A backend where you describe a data type in JSON and get working APIs at once, with offline sync for people in the field.',
    mine: 'Audit logging, offline sync, conflict handling and schema versioning.',
    link: { href: 'https://github.com/husnain417/Toolvio_Backend', label: 'Read the code' },
  },
]

export const WORK_HEADING = 'Selected work'
export const MINE_LABEL = 'My part'
export const CASE_LINK = 'Read the case study'

export const MORE_HEADING = 'More projects'
export const MORE = [
  {
    p: 'clientos',
    name: 'Client OS',
    text: 'Contracts, e-signing, invoices and intake for client work. I built contract templates with short codes, the signing flow, Stripe subscriptions and the client views.',
    when: '2026',
    links: [],
  },
  {
    p: 'marketing',
    name: 'Marketing MCP plugin',
    text: 'Gives a marketing team AI tools for planning, leads and reports. I worked on lead management, weekly reports and recurring workflows.',
    when: '2026',
    links: [],
  },
  {
    p: 'projectos',
    name: 'Project OS',
    text: 'Project management built on Plane. With a teammate, I worked on the app, its MCP tools and a browser extension for activity status.',
    when: '2026',
    links: [],
  },
  {
    p: 'release',
    name: 'Release Readiness Agent',
    text: 'An AI agent that reviews a pull request before release, flags risky changes and suggests a rollback plan.',
    when: 'Jul 2026',
    links: [{ href: 'https://github.com/husnain417/Release-Readiness-Agent', label: 'Code', aria: 'Code for the Release Readiness Agent' }],
  },
  {
    p: 'smallweb',
    name: 'The Small Web',
    text: 'A small browser with its own web, where people publish, search and visit sandboxed pages.',
    when: 'Dec 2026',
    links: [{ href: 'https://github.com/husnain417/small-web', label: 'Code', aria: 'Code for The Small Web' }],
  },
  {
    p: 'limiter',
    name: 'Rate limiter service',
    text: "Token bucket and sliding window limits. Each token bucket check runs as one Lua script in Redis, so parallel requests can't slip past.",
    when: 'Jun 2026',
    links: [
      { href: 'https://github.com/husnain417/Bucket-Rate-Limiter-Service', label: 'Code', aria: 'Code for the rate limiter service' },
    ],
  },
  {
    p: 'steth',
    name: 'Steth',
    text: 'Online store for medical wear. I built nearly all of the backend and the admin panel: orders, student verification and dashboards.',
    when: '2025 to 2026',
    links: [{ href: 'https://stethset.com/', label: 'Site', aria: 'Site of the Steth store' }],
  },
  {
    p: 'daad',
    name: 'Daad',
    text: 'Multi-vendor fashion store. I built the payments, payouts and delivery parts of the Spring Boot backend.',
    when: '2025 to 2026',
    links: [
      { href: 'https://www.daadfashion.com/', label: 'Site', aria: 'Site of the Daad store' },
      { href: 'https://github.com/husnain417/Daad_backend', label: 'Code', aria: 'Code for Daad' },
    ],
  },
  {
    p: 'garment',
    name: 'Garment extraction',
    text: 'Cuts garments out of photos with a published, pretrained model (SCHP). I built the cropping steps, adapted it to run on CPU and prototyped a fix for missed shoes.',
    when: 'Nov 2025',
    links: [{ href: 'https://github.com/husnain417/Self-Correctionn-Human-Parsing', label: 'Code', aria: 'Code for garment extraction' }],
  },
]
