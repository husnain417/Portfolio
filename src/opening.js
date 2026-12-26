/*
 * The opening. While the desk loads, a small lamp hops in over a line that fills up. Once everything is ready it
 * switches on, and its light opens the page. This file is put into index.html itself, so it starts at once.
 * window.opening: step() says one more part has loaded, end() says the page is ready, and ground() waits until the
 * lamp is on the ground, for work that stops the picture for a moment. A click skips it.
 */
;(function () {
  const el = document.querySelector('.intro')
  if (location.hash) return el.remove() // a link to a case study opens at once
  document.documentElement.classList.add('opening')
  const $ = (q) => el.querySelector(q)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const HOPS = 3
  const HOP = 0.52 // seconds
  const REACH = 78 // how far one hop goes
  const HOME = 236
  const FLOOR = 200
  const rad = Math.PI / 180
  const ease = (t) => t * t * (3 - 2 * t)
  let parts = 0
  let ready = false
  let lit = 0 // when it switched on
  let time = 0
  let last = 0
  let hop = still ? HOPS : 0
  let hopAt = 0
  let restAt = 0
  let landed = [] // work that waits until the lamp stands still
  // Each of these follows its goal like a spring, so every move overshoots a little.
  const bend = { v: 0, x: 0, k: 420, d: 19 } // 1 is a crouch, below 0 is a stretch
  const nod = { v: 0, x: 36, k: 210, d: 13 } // the head, in degrees
  const lean = { v: 0, x: 0, k: 260, d: 20 }
  const follow = (s, goal, dt) => {
    s.v += ((goal - s.x) * s.k - s.v * s.d) * dt
    s.x += s.v * dt
  }

  function draw(x, y) {
    const a = (24 + bend.x * 30) * rad
    const b = (30 + bend.x * 34) * rad
    const elbow = [Math.sin(a) * 60, -8 - Math.cos(a) * 60]
    const neck = [elbow[0] - Math.sin(b) * 62, elbow[1] - Math.cos(b) * 62]
    $('.in-lamp').setAttribute('transform', `translate(${x} ${FLOOR - y}) rotate(${lean.x})`)
    $('.in-arm').setAttribute('d', `M0-6 ${elbow} ${neck}`)
    $('.in-elbow').setAttribute('transform', `translate(${elbow})`)
    $('.in-head').setAttribute('transform', `translate(${neck}) rotate(${nod.x})`)
    const near = 1 - y / 90
    $('.in-shade').setAttribute('transform', `translate(${x} ${FLOOR + 3}) scale(${0.55 + near * 0.45} 1)`)
    $('.in-shade').style.opacity = near * 0.8
  }

  function frame(now) {
    // A busy moment while the desk is built pauses the lamp, it does not make it jump.
    const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016)
    last = now
    time += dt
    let y = 0
    let x = HOME + Math.max(0, HOPS - hop) * REACH
    let crouch = 0
    let face = 36
    let tilt = 0
    const t = (time - hopAt) / HOP
    const arriving = hop < HOPS
    if (hopAt >= 0 && !still) {
      const high = arriving ? 40 + hop * 7 : 17
      if (t < 0.34) crouch = 0.85
      else if (t < 0.8) {
        const u = (t - 0.34) / 0.46
        y = 4 * high * u * (1 - u)
        if (arriving) x -= REACH * u
        crouch = u < 0.55 ? -0.6 : 0.1
        tilt = arriving ? -9 * (1 - u) : 0
        face = 36 + (u < 0.5 ? 20 : -12)
      } else {
        if (arriving) x -= REACH
        crouch = 0.75
        face = 46
      }
      if (t >= 1) {
        if (arriving) hop++
        x = HOME + (HOPS - hop) * REACH
        hopAt = hop < HOPS ? time : -1
        restAt = time
      }
      // Low on its feet, just after it lands: a short stop looks natural here.
      if (t >= 0.9 || t < 0.12) free()
    } else {
      free()
      // It looks around, and hops on the spot if it has to wait.
      const wait = time - restAt
      face = wait < 0.3 ? 30 : wait < 0.75 ? 66 : wait < 1.2 ? 14 : 36
      crouch = wait < 0.3 ? 0 : wait < 0.75 ? -0.25 : 0.1
      if (ready && !lit && wait > 0.42) switchOn()
      else if (!lit && !still && wait > 1.6) hopAt = time
      if (lit) {
        face = 34
        crouch = -0.2
      }
    }
    for (let i = 0; i < 4; i++) {
      follow(bend, crouch, dt / 4)
      follow(nod, face, dt / 4)
      follow(lean, tilt, dt / 4)
    }
    $('.in-lamp').style.opacity = still ? 1 : ease(Math.min(1, time / 0.4))
    draw(x, y)
    if (el.isConnected) requestAnimationFrame(frame)
  }

  function free() {
    landed.forEach((go) => go())
    landed = []
  }
  // Never longer than half a second.
  const ground = () => new Promise((go) => (landed.push(go), setTimeout(go, 500)))

  function switchOn() {
    if (lit) return
    lit = 1
    bend.v += 7 // a small start, as the light comes on
    const r = $('.in-bulb').getBoundingClientRect()
    el.style.setProperty('--x', `${r.left + r.width / 2}px`)
    el.style.setProperty('--y', `${r.top + r.height / 2}px`)
    el.classList.add('on')
    setTimeout(() => el.remove(), 1750)
  }
  const step = () => el.style.setProperty('--at', Math.min(1, 0.12 + ++parts * 0.2))
  const end = () => {
    ready = true
    el.style.setProperty('--at', 1)
  }
  setTimeout(end, 7000) // slow or no connection: the text is there to read
  el.addEventListener('click', switchOn)
  window.opening = { step, end, ground }
  requestAnimationFrame(frame)
})()
