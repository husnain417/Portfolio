/* The page around the room: scroll, framing, theme, links, case pages, and moving the one canvas between its two places. */
import { startLower } from './sections.js'
import { CAM_Y, makeRoom, ramp } from './scene/room.js'
import { clamp } from './scene/things.js'
import { RATIO } from './scene/wall.js'

const STEP = 0.8 // screens of scroll per project
const onDesk = (deskY, k) => deskY - CAM_Y * k * (8 / 8.38)

function start(root) {
  const opening = window.opening || { step() {}, end() {}, ground() {} }
  const $ = (q) => root.querySelector(q)
  const $$ = (q) => [...root.querySelectorAll(q)]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = matchMedia('(max-width: 900px)')
  const listen = (target, type, fn, more) => target.addEventListener(type, fn, more)
  const main = $('.page')
  const roomEl = $('.room')
  const pin = $('.pin')
  const stage = $('.stage')
  const canvas = $('.stage canvas')
  const hero = $('.hero')
  const say = $('.say')
  const works = $('.works')
  const articles = $$('.works article')
  const names = $$('.head nav a')
  const contact = $('#contact')
  const slot = $('.endslot')
  const text = $('.contact-text')
  const mail = $('#contact a[href^="mailto:"]') || text
  const themeButton = $('.theme')
  const lampButton = $('.lampswitch')
  const hint = $('.hint')
  const cases = $('.cases')
  const layer = $('.over')
  let room = null

  const s = {
    W: 0,
    H: 0,
    phone: false,
    hand: 1, // scroll the hand-over takes
    top: 0,
    views: [{}, {}],
    end: {},
    peek: false, // he leans in at the contact section
    pic: {},
    rest: mail,
    goal: 0, // of the hand-over, 0 to 1
    index: -1, // project on the wall
    leave: 0,
    host: 'room',
    still: () => reduce.matches,
    dark: () => root.dataset.theme === 'dark',
  }
  let roomEnd = 0
  let openCase = null
  let flight = null
  let moving = Promise.resolve() // the case page that is opening or closing
  let opener = null // the link that asked for it
  root.classList.add('gl')

  /*
   * Theme. In light mode the room lights go down for the show and come up again after it.
   * The button always flips what you see; during the show it moves only the room lights.
   */
  let choice = 'dark'
  try {
    if (localStorage.getItem('theme') === 'light') choice = 'light'
  } catch {}
  let show = false
  let lightsUp = false // turned up by hand during the show
  let wasDark = false
  function applyTheme() {
    const theme = show && !lightsUp ? 'dark' : choice
    if (root.dataset.theme !== theme) {
      root.dataset.theme = theme
      room?.wake()
    }
    const label = theme === 'dark' ? 'Turn the lights on' : 'Turn the lights off'
    themeButton.setAttribute('aria-label', label)
    themeButton.title = label
  }
  listen(themeButton, 'click', () => {
    const dark = s.dark()
    if (show && choice === 'light') {
      if (!dark && wasDark) choice = 'dark'
      lightsUp = dark
      wasDark = false
    } else {
      wasDark = lightsUp = show && dark
      choice = dark ? 'light' : 'dark'
    }
    try {
      localStorage.setItem('theme', choice)
    } catch {}
    applyTheme()
  })

  /* Scroll. */
  const topOf = (el) => el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop
  const startOf = (i) => (s.phone ? topOf(articles[i]) - 82 : s.hand + (i * STEP + 0.12) * s.H)
  function readScroll() {
    if (openCase) return
    const y = (s.top = root.scrollTop)
    let goal = s.phone ? 0 : clamp(y / s.hand, [0, 1]) // on a phone the hero scrolls away and the projects are plain blocks
    if (s.still()) goal = goal > 0.5 ? 1 : 0
    let next = -1
    if (s.phone) articles.forEach((a, i) => topOf(a) - y < s.H * 0.62 && (next = i))
    else if (goal > 0.45) next = clamp(Math.floor((y - s.hand) / (STEP * s.H)), [0, 3])
    s.goal = goal
    const over = roomEnd - s.H // where the room starts to scroll away
    s.leave = s.phone ? 0 : ramp(over - 0.3 * s.H, over + 0.12 * s.H, y)
    show = !!room && (s.phone ? y > s.H * 0.4 && y < over + s.H * 0.4 : goal > 0.42 && y < over - s.H * 0.14)
    if (next !== s.index) {
      s.index = next
      articles.forEach((a, i) => a.classList.toggle('on', i === next))
      names.forEach((a, i) => (i === next ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    }
    works.classList.toggle('in', next >= 0)
    root.classList.toggle('away', goal > 0.06)
    root.classList.toggle('past', y > (s.phone ? s.H * 0.86 : over + 4))
    // The hero's words are gone before the work's words come in the same place.
    say.style.setProperty('--say', s.phone ? 1 : 1 - ramp(0.3, 0.42, goal))
    say.classList.toggle('gone', !s.phone && goal > 0.4)
    if (y < s.H * 1.1) hero.style.setProperty('--s', `${y}px`)
    // The canvas goes to whichever of its two places is nearer.
    if (slot) {
      const near = topOf(slot) - y
      const host = near < s.H * 1.25 && y > over + s.H * 0.8 ? 'end' : 'room'
      if (host !== s.host) {
        s.host = host
        ;(host === 'end' ? slot : pin).append(stage)
        root.classList.toggle('atend', host === 'end')
        room?.fit()
      }
      s.peek = near < s.H * 0.35 || y > root.scrollHeight - s.H - 60
    }
    applyTheme()
    room?.wake()
  }
  const go = (y) => root.scrollTo({ top: Math.round(y), behavior: s.still() ? 'instant' : 'smooth' })
  const focusOn = (el) => {
    if (!el.matches('a, button')) el.tabIndex = -1
    el.focus({ preventScroll: true })
  }
  function goTo(id) {
    if (id === 'top') {
      go(0)
      return focusOn($('.brand'))
    }
    const i = articles.findIndex((a) => a.id === id)
    const target = i >= 0 ? articles[i] : root.querySelector(`#${CSS.escape(id)}`)
    if (!target) return
    if (room && (i >= 0 || id === 'work')) go(startOf(Math.max(i, 0)))
    else go(id === 'contact' ? topOf(target) : topOf(target.querySelector('h2, h3') || target) - 112) // clear of the bar
    focusOn(target.querySelector('h2, h3') || target)
  }

  /* Framing. A view is k pixels per unit 8 units away, the camera's axis on screen at (cx, cy), and the camera at camX. */
  function measure() {
    s.H = root.clientHeight
    s.W = root.clientWidth
    root.style.setProperty('--H', `${s.H}px`)
    const { W, H, views, pic } = s
    s.phone = narrow.matches
    s.hand = 0.95 * H
    const deskView = (height, end) => {
      const deskY = s.phone ? height - 112 : height * 0.77
      const k = s.phone ? Math.min(W / 3.3, 150, Math.max(48, (deskY - end - 14) / 1.84)) : Math.min(height / 3.8, W / 5.9)
      return { k, cx: s.phone ? W / 2 - 0.3 * k : W * 0.655, cy: onDesk(deskY, k), camX: 0 }
    }
    views[0] = deskView(H, say.getBoundingClientRect().bottom - hero.getBoundingClientRect().top)
    if (slot) {
      const h = slot.clientHeight
      const k = s.phone ? Math.min(W * 0.4, 170) : Math.min(h * 0.42, W * 0.23)
      s.end = { k, cx: W, cy: (s.phone ? h - 150 : h * 0.52) - 0.805 * k, camX: 0 }
    }
    if (s.phone) {
      views[1] = views[0]
      Object.assign(pic, { w: 300, h: 300 / RATIO, x: 0, y: 0 })
      roomEl.style.height = ''
    } else {
      const pad = parseFloat(getComputedStyle(hero).paddingLeft)
      const col = clamp(W * 0.285, [330, 440])
      works.style.setProperty('--col', `${col}px`)
      const end = Math.max(...articles.map((a) => a.querySelector('.acts').getBoundingClientRect().bottom)) - works.getBoundingClientRect().top
      const deskY = H * 0.9
      const left = pad + col + Math.max(48, W * 0.045)
      const top = parseFloat(getComputedStyle(works).paddingTop) - 4
      // He sits under the text. In a short window there is no room there, so he sits under the picture.
      let k = Math.min((deskY - end - 14) / 1.84, H / 6.4)
      const under = k < 70
      if (under) k = H / 8.6
      const pw = Math.min(W - pad - left, (deskY - (under ? 1.84 * k + 12 : 1.2 * k + 14) - top) * RATIO)
      const fig = under ? W - pad - pw + 0.9 * k : pad + 1.45 * k
      views[1] = { k, camX: 1.4, cx: fig + 1.288 * k, cy: onDesk(deskY, k) }
      Object.assign(pic, { w: pw, h: pw / RATIO, x: W - pad - pw, y: top })
      roomEl.style.height = root.classList.contains('gl') ? `${s.hand + (4 * STEP + 1.16) * H}px` : ''
    }
    roomEnd = roomEl.offsetHeight
    for (const n of ['x', 'y', 'w', 'h']) works.style.setProperty(`--p${n}`, `${pic[n]}px`)
  }
  function relayout() {
    if (openCase || flight) return
    measure()
    readScroll()
    room?.fit()
  }

  /* Case pages. The lit picture on the wall grows into the picture at the top of the page, and shrinks back when it closes. */
  const cardOf = (id) => articles.find((a) => a.id === id)
  const inRoot = (el) => {
    const r = el.getBoundingClientRect()
    const o = root.getBoundingClientRect()
    return { left: r.left - o.left, top: r.top - o.top, width: r.width, height: r.height }
  }
  const litRect = (id) => (room && !s.phone ? { left: s.pic.x, top: s.pic.y, width: s.pic.w, height: s.pic.h } : inRoot(cardOf(id).querySelector('.shot')))
  const casePic = (page) => page.querySelector('.case-pic')
  const caseRect = (page) => inRoot(casePic(page).querySelector('img') || casePic(page))
  async function fly(id, from, to) {
    if (s.still()) return
    const img = document.createElement('img')
    img.src = cardOf(id).querySelector('img').getAttribute('src')
    img.alt = ''
    img.className = 'fly'
    layer.append(img)
    const at = (r) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` })
    flight = img.animate([at(from), at(to)], { duration: 640, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'both' })
    await flight.finished.catch(() => {})
    return img
  }
  const pause = (quick) => new Promise((r) => setTimeout(r, quick || s.still() ? 0 : 520))
  const float = (top) => {
    cases.classList.toggle('float', top !== null)
    cases.style.top = top === null ? '' : `${top}px`
  }
  async function showCase(id, link, quick) {
    const page = root.querySelector(`#case-${CSS.escape(id)}`)
    if (!page || flight) return
    if (openCase) {
      // From one case to the next.
      openCase.page.hidden = true
      page.hidden = false
      openCase = { ...openCase, id, page, link: openCase.lit ? cardOf(id).querySelector('.go') : openCase.link }
      root.scrollTop = 0
      return focusOn(page.querySelector('h1, h2') || page)
    }
    const y = root.scrollTop
    const lit = !!link.closest('.works') // opened from the wall, so the picture can fly
    openCase = { id, page, link, y, first: id, lit }
    show = false
    page.hidden = false
    float(y)
    root.classList.add('incase')
    applyTheme()
    if (lit) casePic(page).style.visibility = 'hidden'
    const img = lit ? await fly(id, litRect(id), caseRect(page)) : await pause(quick)
    main.hidden = true
    float(null)
    root.scrollTop = 0
    casePic(page).style.visibility = ''
    img?.remove()
    flight = null
    focusOn(page.querySelector('h1, h2') || page)
  }
  async function closeCase() {
    if (!openCase || flight) return
    const { id, page, link, first, y, lit } = openCase
    const was = caseRect(page)
    const scrolled = root.scrollTop
    main.hidden = false
    float(0)
    root.scrollTop = first === id || !lit ? y : startOf(articles.indexOf(cardOf(id)))
    float(root.scrollTop - scrolled)
    if (lit) casePic(page).style.visibility = 'hidden'
    openCase = null
    readScroll()
    room?.settle()
    root.classList.remove('incase')
    page.classList.add('leaving')
    const img = lit ? await fly(id, was, litRect(id)) : await pause()
    img?.remove()
    flight = null
    page.hidden = true
    page.classList.remove('leaving')
    casePic(page).style.visibility = ''
    float(null)
    if (link) focusOn(link)
    relayout()
  }

  /*
   * The address says which case page is open: #millos, #olli and so on. Links and the Back button only change the
   * address; sync then makes the page follow it, one move at a time.
   */
  const title = document.title
  const caseInUrl = () => {
    const id = location.hash.slice(1)
    return articles.some((a) => a.id === id) ? id : ''
  }
  function sync(quick) {
    moving = moving.then(async () => {
      const id = caseInUrl()
      if (id === (openCase?.id || '')) return
      if (id) await showCase(id, opener || cardOf(id).querySelector('.go'), quick)
      else await closeCase()
      opener = null
      document.title = id ? `${root.querySelector(`#case-${id} h2`).textContent}, Ghulam Husnain` : title
    })
    return moving
  }
  const address = (id) => (id ? `#${id}` : location.pathname + location.search)
  function leaveCase() {
    if (history.state?.inside) history.back() // the page before it is ours, so Back does the rest
    else {
      history.replaceState(null, '', address(''))
      sync()
    }
  }
  history.scrollRestoration = 'manual'
  listen(window, 'popstate', () => sync())

  listen(root, 'click', (event) => {
    const el = event.target.closest?.('a, button')
    if (!el || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (el.dataset.case) {
      event.preventDefault()
      const link = el.classList.contains('shot') ? cardOf(el.dataset.case).querySelector('.go') : el
      opener = link
      if (caseInUrl()) history.replaceState(history.state, '', address(el.dataset.case))
      else history.pushState({ inside: true }, '', address(el.dataset.case))
      return void sync()
    }
    if (el.hasAttribute('data-case-close')) {
      event.preventDefault()
      return void leaveCase()
    }
    const id = el.getAttribute('href')?.match(/^#(.+)/)?.[1]
    if (!id) return
    event.preventDefault()
    if (caseInUrl()) history.replaceState(null, '', address(''))
    sync().then(() => goTo(id))
  })
  listen(document, 'keydown', (event) => {
    if (event.key === 'Escape' && openCase) leaveCase()
  })
  // Tabbing to a project's link brings that project to the wall.
  articles.forEach((a, i) =>
    listen(a, 'focusin', (event) => {
      if (room && !flight && !s.phone && i !== s.index && event.target.matches('a:focus-visible')) root.scrollTo({ top: startOf(i), behavior: 'instant' })
    }),
  )
  // At the end he looks at the link you point at.
  if (contact) {
    const watch = (event) => room?.watch(event.target.closest?.('.contact-text a, .contact-text button'))
    listen(contact, 'pointerover', watch)
    listen(contact, 'focusin', watch)
    listen(contact, 'pointerleave', () => room?.watch(null))
    listen(contact, 'focusout', () => room?.watch(null))
  }
  listen(lampButton, 'click', () => room?.toggle())

  const tip = matchMedia('(hover: hover)').matches ? 'The lamp follows you' : 'Drag the lamp'
  hint.textContent = tip
  function onLamp(on) {
    lampButton.textContent = on ? 'Turn it off' : 'Turn it on'
  }

  /* Without WebGL the page is plain: text, then pictures. */
  function plain() {
    opening.end()
    room?.stop()
    room = null
    show = false
    root.classList.remove('gl', 'live', 'away')
    measure()
    applyTheme()
  }

  applyTheme()
  startLower(root)
  relayout()
  listen(root, 'scroll', readScroll, { passive: true })
  const asked = location.hash.slice(1)
  if (caseInUrl()) {
    root.scrollTop = startOf(articles.findIndex((a) => a.id === asked))
    readScroll()
    sync(true)
  } else if (asked && root.querySelector(`section#${CSS.escape(asked)}`)) goTo(asked)
  else root.focus({ preventScroll: true }) // so the arrow keys and Space scroll the page
  startScrollBar(root, listen)
  listen(reduce, 'change', relayout)
  new ResizeObserver(relayout).observe(root)
  document.fonts.ready.then(relayout)
  makeRoom({
    canvas,
    s,
    title: $('h1'),
    onLamp,
    onNext: () => go(startOf((Math.max(s.index, 0) + 1) % 4)),
    onStep: opening.step,
    quiet: opening.ground,
    onLive: () => {
      root.classList.add('live')
      opening.end()
    },
    onLost: plain,
  })
    .then((made) => {
      room = made
      relayout()
    })
    .catch((error) => {
      console.error(error)
      plain()
    })

}

/* The scroll bar: as long as the part of the page you see. Drag it, or scroll as always. */
function startScrollBar(root, listen) {
  const bar = root.querySelector('.scroll i')
  let held = null
  const room = () => root.clientHeight - bar.offsetHeight
  function draw() {
    const H = root.clientHeight
    const all = root.scrollHeight
    bar.style.setProperty('--long', all > H ? `${Math.max(56, (H * H) / all)}px` : '0')
    bar.style.transform = `translateY(${(root.scrollTop / Math.max(1, all - H)) * room()}px)`
  }
  listen(root, 'scroll', draw, { passive: true })
  new ResizeObserver(draw).observe(root)
  new ResizeObserver(draw).observe(root.querySelector('.page'))
  listen(bar, 'pointerdown', (event) => {
    if (event.button) return
    event.preventDefault()
    held = { y: event.clientY, top: root.scrollTop }
    bar.setPointerCapture(event.pointerId)
    bar.classList.add('held')
  })
  listen(bar, 'pointermove', (event) => {
    if (held) root.scrollTo({ top: held.top + ((event.clientY - held.y) / room()) * (root.scrollHeight - root.clientHeight), behavior: 'instant' })
  })
  const drop = () => {
    held = null
    bar.classList.remove('held')
  }
  listen(bar, 'pointerup', drop)
  listen(bar, 'pointercancel', drop)
}

start(document.querySelector('.site'))
