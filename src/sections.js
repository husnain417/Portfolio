/* Everything that moves below the work section and inside the case pages. No window scroll, no hash. */
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

/* The example loop. Each step: stop on the ring, which part it belongs to, what it says, what it adds. */
const STEPS = [
  [0, 'context', 'First she finds the line you mean.', ['Plan', 'Find the line']],
  [1, 'tools', 'She calls a tool to read the real list, so she never answers from memory.', ['Tool', 'Read the lines']],
  [2, 'context', 'One line matches what you said.', ['Result', 'One match']],
  [3, 'harness', 'Deleting needs a yes. She asks, and waits for you.', ['Milli', 'Delete this line?']],
  [0, 'context', 'You say yes. It covers this line and nothing else.', ['You', 'Yes']],
  [1, 'tools', 'She deletes it, and records the change so it can be undone.', ['Tool', 'Delete the line']],
  [2, 'loop', 'She reads the list again, to see that it is really gone.', ['Result', 'The line is gone']],
  [3, 'harness', 'Only now does she say it is done. Ask her to undo it, and the line comes back.', ['Milli', 'Done']],
]
const TASK = ['You', 'Delete the second base cabinet']

function startLoop(root, on) {
  const box = root.querySelector('[data-loop]')
  if (!box) return
  const button = box.querySelector('[data-step]'), say = box.querySelector('[data-say]'), list = box.querySelector('[data-context]')
  const hand = box.querySelector('.lo-hand'), stops = [...box.querySelectorAll('[data-stop]')]
  const parts = [...root.querySelectorAll('[data-part]')]
  let at = 0, turn = 0
  const line = ([kind, text], fresh) => {
    const li = document.createElement('li'), b = document.createElement('b')
    b.textContent = kind
    li.append(b, ' ' + text)
    li.classList.toggle('new', !!fresh)
    return li
  }
  const draw = () => {
    const [stop, part, text] = STEPS[at], end = at === STEPS.length - 1
    hand.style.transform = `rotate(${turn * 90}deg)`
    stops.forEach((el, i) => el.classList.toggle('on', i === stop))
    stops[3].textContent = end ? 'Answer' : 'Go again'
    parts.forEach((el) => el.classList.toggle('on', el.dataset.part === part))
    say.textContent = text
    button.textContent = end ? 'Start again' : 'Next step'
    const seen = STEPS.slice(0, at + 1).map((s) => s[3])
    list.replaceChildren(line(TASK), ...seen.flatMap((s, i) => (s ? [line(s, i === at)] : [])))
  }
  on(button, 'click', () => {
    at = (at + 1) % STEPS.length
    turn++
    box.classList.add('going')
    draw()
  })
}

/* Tools and projects. Point to look, press to keep. */
function startMap(root, on, stops) {
  const map = root.querySelector('[data-map]')
  if (!map) return
  const tools = [...map.querySelectorAll('[data-tool]')], projects = [...map.querySelectorAll('[data-uses]')]
  const wires = map.querySelector('.lo-wires'), told = map.querySelector('[data-told]'), hint = told.textContent
  const uses = new Map(projects.map((p) => [p, p.dataset.uses.split(', ')]))
  let kept = null
  const pairs = (el) => (uses.has(el) ? tools.filter((t) => uses.get(el).includes(t.dataset.tool)).map((t) => [t, el]) : projects.filter((p) => uses.get(p).includes(el.dataset.tool)).map((p) => [el, p]))
  let shown = null
  function draw() {
    wires.replaceChildren()
    if (!shown || getComputedStyle(wires).display === 'none') return
    const m = map.getBoundingClientRect()
    wires.setAttribute('viewBox', `0 0 ${m.width} ${m.height}`)
    for (const [t, p] of pairs(shown)) {
      const a = t.getBoundingClientRect(), b = p.getBoundingClientRect()
      const x = a.right - m.left + 6, y = a.top + a.height / 2 - m.top + 13, X = b.left - m.left - 10, Y = b.top + b.height / 2 - m.top
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      /* Run under its own row of words first, then across the gap. */
      const gap = map.querySelector('.lo-used').getBoundingClientRect().left - m.left - 150
      const from = Math.max(gap, x)
      path.setAttribute('d', `M${a.left - m.left} ${y}H${from}C${from + 80} ${y} ${X - 80} ${Y} ${X} ${Y}`)
      wires.append(path)
    }
  }
  function show(el, speak) {
    shown = el
    const lit = new Set(el ? pairs(el).flat() : [])
    map.classList.toggle('lit', !!el)
    for (const b of [...tools, ...projects]) {
      b.classList.toggle('on', lit.has(b))
      b.setAttribute('aria-pressed', b === kept)
    }
    if (speak) {
      const names = el ? (uses.has(el) ? uses.get(el) : pairs(el).map(([, p]) => p.textContent)) : []
      told.textContent = el ? el.textContent + (uses.has(el) ? ' runs on ' : ' is in ') + names.join(', ') + '.' : hint
    }
    draw()
  }
  for (const b of [...tools, ...projects]) {
    on(b, 'pointerenter', (e) => e.pointerType === 'mouse' && show(b))
    on(b, 'pointerleave', (e) => e.pointerType === 'mouse' && show(kept))
    on(b, 'focus', () => b.matches(':focus-visible') && show(b))
    on(b, 'blur', () => show(kept))
    on(b, 'click', () => {
      kept = kept === b ? null : b
      show(kept, true)
    })
  }
  kept = projects.find((p) => p.textContent === 'Wearism') || null
  show(kept)
  const sizes = new ResizeObserver(draw)
  sizes.observe(map)
  document.fonts?.ready.then(draw)
  stops.push(() => sizes.disconnect())
}

function startCopy(root, on, stops) {
  const button = root.querySelector('[data-copy]')
  if (!button) return
  const mail = root.querySelector('[data-mail]'), status = root.querySelector('[data-copied]'), label = button.textContent
  let timer
  stops.push(() => clearTimeout(timer))
  const done = (ok) => {
    button.textContent = ok ? 'Copied' : 'Select and copy'
    status.textContent = ok ? 'Email copied' : 'Copy did not work. The address is selected.'
    if (!ok) getSelection().selectAllChildren(mail)
    clearTimeout(timer)
    timer = setTimeout(() => ((button.textContent = label), (status.textContent = '')), 2500)
  }
  const byHand = () => {
    const area = document.createElement('textarea')
    area.value = mail.textContent
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.append(area)
    area.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch {}
    area.remove()
    button.focus()
    done(ok)
  }
  on(button, 'click', () => (navigator.clipboard?.writeText ? navigator.clipboard.writeText(mail.textContent).then(() => done(true), byHand) : byHand()))
}

/* A dot that travels between two boxes that face each other. */
function ends(a, b, across) {
  const A = a.getBoundingClientRect(), B = b.getBoundingClientRect()
  const y = A.top + A.height / 2
  if (B.left >= A.right) return [[A.right, y], [B.left, y]]
  if (B.right <= A.left) return [[A.left, y], [B.right, y]]
  const tall = A.width <= B.width ? A : B
  const x = across ? tall.left + tall.width / 2 : tall.left + 29
  return B.top >= A.bottom ? [[x, A.bottom], [x, B.top]] : [[x, A.top], [x, B.bottom]]
}
function travel(host, [a, b], ms, signal) {
  if (signal.aborted) return Promise.resolve()
  const h = host.getBoundingClientRect(), dot = document.createElement('i')
  dot.className = 'cs-dot'
  dot.setAttribute('aria-hidden', 'true')
  host.append(dot)
  const at = (p) => `translate(${p[0] - h.left}px,${p[1] - h.top}px)`
  const move = dot.animate([{ transform: at(a) }, { transform: at(b) }], { duration: ms, easing: 'ease-in-out', fill: 'both' })
  const cancel = () => move.cancel()
  signal.addEventListener('abort', cancel, { once: true })
  return move.finished.catch(() => {}).then(() => (signal.removeEventListener('abort', cancel), dot.remove()))
}

function startDiagram(dia, still, on, stops) {
  const page = dia.closest('.case'), button = dia.parentElement.querySelector('[data-replay]')
  const nodes = [...dia.querySelectorAll('.node')], loop = dia.querySelector('.loop')
  const path = loop ? [...nodes, loop, nodes[0]] : nodes
  let run = null, timer
  const stop = () => {
    clearTimeout(timer)
    run?.abort()
    run = null
    path.forEach((n) => n.classList.remove('hit'))
    button.removeAttribute('aria-disabled')
  }
  const across = () => getComputedStyle(dia).gridTemplateColumns.split(' ').length > 1
  const go = async () => {
    if (run || still.matches) return
    const mine = (run = new AbortController())
    button.setAttribute('aria-disabled', 'true')
    const steps = loop && !across() ? path.slice(0, -1) : path
    for (const [k, node] of steps.entries()) {
      if (k) await travel(dia, ends(steps[k - 1], node, across()), 320, mine.signal)
      if (mine.signal.aborted) return
      node.classList.add('hit')
      setTimeout(() => node.classList.remove('hit'), 650)
      await wait(260)
      if (mine.signal.aborted) return
    }
    run = null
    button.removeAttribute('aria-disabled')
  }
  const seen = new IntersectionObserver((entries) => {
    if (!entries[entries.length - 1].isIntersecting) return
    seen.disconnect()
    timer = setTimeout(go, 250)
  }, { threshold: 0.5 })
  seen.observe(dia)
  const closed = new MutationObserver(() => page.hidden && stop())
  closed.observe(page, { attributes: true, attributeFilter: ['hidden'] })
  on(button, 'click', go)
  stops.push(() => (seen.disconnect(), closed.disconnect(), stop()))
}

/* The rules of the Toolvio backend with its documented settings:
   only changed fields are sent, so edits to different fields both stay;
   the same field: the last one to sync wins, the audit log keeps the other;
   the record was deleted: the edit is not applied, and it is flagged. */
const BASE = { status: 'Scheduled', notes: 'Use side gate' }
const FIELD = { status: 'Status', notes: 'Notes' }
const PRESETS = {
  fields: [{ status: 'Done' }, { notes: 'Dog in the yard' }, false],
  same: [{ status: 'Done' }, { status: 'Needs parts' }, false],
  gone: [{}, { notes: 'Dog in the yard' }, true],
}
const fresh = (which) => {
  const [a, b, gone] = PRESETS[which]
  return { which, state: 'off', log: [], dev: { a: { ...BASE, ...a }, b: { ...BASE, ...b } }, srv: { v: 1, gone, by: {}, hot: {}, ...BASE } }
}
const names = (keys) => keys.map((k) => FIELD[k].toLowerCase()).join(' and ')
const quote = (value) => value || '(empty)'
function push({ dev, srv, log }, d) {
  const name = d === 'a' ? 'Phone A' : 'Phone B'
  const say = (text, flag) => log.push({ text: name + text, flag })
  const changed = Object.keys(FIELD).filter((k) => dev[d][k] !== BASE[k])
  srv.hot = {}
  if (!changed.length) return say(' had nothing to send.')
  if (srv.gone) {
    dev[d].say = 'Edit held'
    return say(' edited a job that no longer exists. Not applied, and flagged for a person to decide.', true)
  }
  const updated = [], same = [], clashes = []
  for (const k of changed) {
    const value = dev[d][k]
    if (srv.by[k] && srv[k] === value) same.push(k)
    else if (srv.by[k]) clashes.push([k, srv[k]])
    else updated.push(k)
    srv[k] = value
    srv.by[k] = name
    srv.hot[k] = 1
  }
  if (updated.length) say(' updated ' + names(updated) + (changed.length === 1 ? ' only.' : '.'))
  if (same.length) say(' sent the same ' + names(same) + '.')
  for (const [k, old] of clashes) say(` synced last, so its ${names([k])}${k === 'notes' ? ' stay' : ' stays'}: ${quote(srv[k])}. The audit log keeps "${quote(old)}".`)
  srv.v++
}
function pull({ dev, srv, log }) {
  srv.hot = {}
  for (const d of ['a', 'b']) {
    if (srv.gone) dev[d].say ||= 'Job removed'
    else Object.assign(dev[d], { status: srv.status, notes: srv.notes })
  }
  if (!srv.gone) log.push({ text: 'Both phones now show the same job.' })
}

function startSync(box, still, on, stops) {
  const grid = box.querySelector('.sync-grid'), log = box.querySelector('.sync-log'), empty = log.textContent
  const boxes = Object.fromEntries([...box.querySelectorAll('[data-dev]')].map((el) => [el.dataset.dev, el]))
  const join = box.querySelector('[data-join]'), reset = box.querySelector('[data-reset]'), tabs = [...box.querySelectorAll('[data-k]')]
  const end = new AbortController()
  let m = fresh('fields'), token = 0
  stops.push(() => (token++, end.abort()))

  function show() {
    const off = m.state === 'off'
    for (const [d, el] of Object.entries(boxes)) {
      const server = d === 's', dev = m.dev[d], live = !server && !off && dev.on
      el.classList.toggle('on', !!live)
      el.classList.toggle('gone', server && m.srv.gone)
      el.querySelector('.dev-h span').textContent = server ? (m.srv.gone ? 'Job deleted by the office' : 'Version ' + m.srv.v) : dev.say || (live ? 'Online' : 'Offline')
      for (const k of Object.keys(FIELD)) {
        const field = el.querySelector(`[data-f=${k}]`), input = field.querySelector('select, input')
        field.classList.toggle('mark', server ? !!m.srv.hot[k] : !dev.say && !live && dev[k] !== BASE[k])
        if (server) field.querySelector('b').textContent = m.srv[k]
        else {
          if (input.value !== dev[k]) input.value = dev[k]
          input.disabled = !off
        }
      }
    }
    log.replaceChildren(...(m.log.length ? m.log : [{ text: empty }]).map(({ text, flag }) => {
      const li = document.createElement('li')
      li.textContent = text
      li.classList.toggle('flag', !!flag)
      return li
    }))
    tabs.forEach((t) => t.setAttribute('aria-pressed', t.dataset.k === m.which))
    off ? join.removeAttribute('aria-disabled') : join.setAttribute('aria-disabled', 'true')
  }
  const load = (which) => {
    token++
    m = fresh(which)
    show()
  }
  async function connect() {
    if (m.state !== 'off') return
    const mine = ++token, ok = () => mine === token, fast = still.matches
    const fly = (from, to) => travel(grid, ends(boxes[from], boxes[to], true), 420, end.signal)
    m.state = 'busy'
    for (const d of ['a', 'b']) {
      m.dev[d].on = true
      show()
      if (!fast) {
        await wait(350)
        if (!ok()) return
        await fly(d, 's')
        if (!ok()) return
      }
      push(m, d)
      show()
      if (!fast) await wait(1100)
      if (!ok()) return
    }
    if (!fast) await Promise.all(['a', 'b'].map((d) => fly('s', d)))
    if (!ok()) return
    pull(m)
    m.state = 'done'
    show()
    if (document.activeElement === join) reset.focus({ preventScroll: true })
  }
  for (const d of ['a', 'b'])
    for (const k of Object.keys(FIELD))
      on(boxes[d].querySelector(`[data-f=${k}] :is(select, input)`), 'input', (e) => {
        if (m.state !== 'off') return
        m.dev[d][k] = e.target.value
        show()
      })
  tabs.forEach((t) => on(t, 'click', () => load(t.dataset.k)))
  on(join, 'click', connect)
  on(reset, 'click', () => load(m.which))
  show()
}

/* Experience: the month under the pointer, and everything that was going on in it. */
function startTime(root, on) {
  const box = root.querySelector('.lo-time'), years = box.querySelector('.lo-years'), label = box.querySelector('.lo-month span')
  const MONTHS = 53, FIRST = 2022 * 12 + 7 // the line runs from August 2022 to December 2026
  const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const rows = [...box.querySelectorAll('li')].map((li) => {
    const { left, width } = li.querySelector('i').style
    const from = Math.round((parseFloat(left) / 100) * MONTHS)
    return { li, from, to: from + Math.round((parseFloat(width) / 100) * MONTHS) }
  })
  const clear = () => {
    box.classList.remove('at')
    rows.forEach(({ li }) => li.classList.remove('on'))
    for (const year of years.children) year.classList.remove('under')
  }
  const show = (event) => {
    if (!event.target.closest('.lo-span, .lo-years')) return clear()
    const r = years.getBoundingClientRect()
    const month = Math.min(MONTHS - 1, Math.max(0, Math.floor(((event.clientX - r.left) / r.width) * MONTHS)))
    const date = FIRST + month
    label.textContent = NAMES[date % 12] + ' ' + Math.floor(date / 12)
    box.style.setProperty('--at', ((month + 0.5) / MONTHS) * 100 + '%')
    box.classList.add('at')
    // The month covers the year beside it, so that year steps back.
    const m = label.getBoundingClientRect()
    for (const year of years.children) {
      const y = year.getBoundingClientRect()
      year.classList.toggle('under', y.right > m.left && y.left + 8 < m.right)
    }
    rows.forEach(({ li, from, to }) => li.classList.toggle('on', month >= from && month < to))
  }
  on(box, 'pointermove', (event) => event.pointerType !== 'touch' && show(event))
  on(box, 'pointerleave', (event) => event.pointerType !== 'touch' && clear())
  // A tap shows it, and a tap anywhere else puts it away.
  on(root, 'click', (event) => (box.contains(event.target) ? show(event) : clear()))
}

export function startLower(root) {
  const listeners = new AbortController(), stops = []
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: listeners.signal })
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  startLoop(root, on)
  startMap(root, on, stops)
  startTime(root, on)
  startCopy(root, on, stops)
  root.querySelectorAll('.cs-dia').forEach((dia) => startDiagram(dia, still, on, stops))
  root.querySelectorAll('[data-sync]').forEach((box) => startSync(box, still, on, stops))
  return () => {
    listeners.abort()
    stops.forEach((stop) => stop())
  }
}
