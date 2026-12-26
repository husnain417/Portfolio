/* The 3D room. One canvas, two places: the hero and work at the top of the page, and the contact section, where only he looks in. */
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  MeshLambertMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PointLight,
  Raycaster,
  Scene,
  SpotLight,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three'
import { ASSETS } from './assets.js'
import { makeLamp } from './lamp.js'
import { wallPaint } from './plaster.js'
import { makeProps } from './props.js'
import { add, addDeskThings, addLaptop, box, clamp, makeFigure, mix, paint, v, woodTexture } from './things.js'
import { makeBooks, makePicture } from './wall.js'

export const CAM_Y = 1.75
const CAM_Z = 7.6
const LEAN = { x: -0.4, y: 0.86, tilt: 0.84 } // how he leans in at the end
const PROJECTS = ['millos', 'olli', 'wearism', 'toolvio']

export const ramp = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const toward = (from, to, by, near = 0.0015) => (Math.abs(to - from) < near ? to : from + (to - from) * by)
const pxPerUnit = (view, z) => (view.k * 8) / (CAM_Z - z)

/* s is the state the page keeps: sizes, framing, scroll and theme. See site.js. */
export async function makeRoom({ canvas, s, title, onLamp, onNext, onLive, onLost, onStep, quiet }) {
  const load = (name) => new TextureLoader().loadAsync(ASSETS[name]).then((map) => (onStep(), map))
  const fonts = Promise.all(['500', '600'].map((w) => document.fonts.load(`${w} 40px 'Host Grotesk'`)))
  const [pictures] = await Promise.all([Promise.all(['figure', 'figure-normal', 'figure-depth'].map(load)), fonts])
  await quiet()
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new Scene()
  const camera = new PerspectiveCamera(29, 1, 0.1, 50)

  const plaster = wallPaint()
  add(scene, new PlaneGeometry(70, 40), plaster, 6, 4, -2.3).castShadow = false
  const wood = woodTexture()
  wood.wrapS = wood.wrapT = 1000
  wood.repeat.set(1.7, 1.7)
  add(scene, box(44, 0.12, 8, 0.03), new MeshLambertMaterial({ map: wood }), 6, -0.06, 3.22).castShadow = false
  addLaptop(scene)
  addDeskThings(scene)
  const figure = makeFigure(scene, pictures)
  const lamp = makeLamp(scene)
  const furniture = [] // everything but him. Hidden at the end; the lights stay, so no shader is built again
  scene.traverse((o) => o.isMesh && !figure.group.getObjectById(o.id) && furniture.push(o))
  const books = makeBooks(scene)
  const props = makeProps(scene)
  const picture = makePicture(scene)

  const sky = new HemisphereLight()
  const moon = new DirectionalLight('#7ea2d6')
  moon.position.set(-4, 3.2, -0.6)
  const sun = new DirectionalLight('#fff6ea')
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 1024)
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.02
  sun.shadow.autoUpdate = false
  Object.assign(sun.shadow.camera, { left: -6, right: 6, bottom: -4, top: 4, near: 1, far: 18 })
  const screenLight = new SpotLight('#86b4ff', 0, 6, 1, 1, 2)
  screenLight.position.set(-0.86, 0.5, -0.15)
  screenLight.target.position.set(0, 1, -0.9)
  const bounce = new PointLight('#ffe2c0', 0, 9, 1.4) // light coming back off the picture
  scene.add(sky, moon, sun, sun.target, screenLight, screenLight.target, bounce)

  const NIGHT = { wall: new Color('#4a5a63'), sky: new Color('#7f9bb5'), ground: new Color('#2a1c16'), skin: new Color('#b9a89c') }
  const DAY = { wall: new Color('#f1f4f5'), sky: new Color('#ffffff'), ground: new Color('#cfc4ba'), skin: new Color('#d8cdc6') }
  const FACE = v(0, 0.85, -0.85)

  let W = 1
  let H = 1
  let host = ''
  let p = s.goal
  let lights = s.dark() ? 0 : 1 // runs evenly from 0 to 1, so the lights take their time
  let power = 0
  let on = true
  let peek = 0 // 1 when he has leaned in
  let peekV = 0
  const look = new Vector2()
  const lookGoal = new Vector2()
  const aim = v(-3, 2.2, -1.5)
  let pointed = null // where the visitor points, on the wall
  let pointedAt = -1e9
  let watched = null // a link he should look at
  let intro = s.still() || s.goal > 0 ? 0 : 1 // 1 while the lamp still lights the headline
  let shown = Math.max(s.index, 0)
  let from = shown
  let slide = 1
  let blinkAt = 0
  const full = Math.min(devicePixelRatio || 1, 2)
  let quick = Math.min(full * 0.85, 1.1) // the pixel ratio while things move
  let ratio = 0
  let request = 0
  let last = 0
  let frames = 0
  let slow = 0
  let grab = null
  let onScreen = true
  let dead = false
  let born = 0 // when the first frame may be drawn
  let titleBox
  let placed = ''
  let sunAt = NaN
  let dirty = true
  const centre = v(0, 0, -2.27)
  const corners = [0, 1, 2, 3].map(() => v(0, 0, -2.26))
  const view = {}
  const css = {}
  const setCss = (el, name, value) => {
    if (css[name] === value) return
    css[name] = value
    el.style.setProperty(name, value)
  }

  function frame(t) {
    const [a, b] = host === 'end' ? [s.end, s.end] : s.views
    view.k = a.k * Math.pow(b.k / a.k, t)
    for (const n of ['cx', 'camX']) view[n] = mix(a[n], b[n], t)
    // Keep the desk's back edge on a straight path while the scale changes.
    const edge = (w) => w.cy + CAM_Y * w.k * (8 / 8.38)
    view.cy = mix(edge(a), edge(b), t) - CAM_Y * view.k * (8 / 8.38)
    camera.position.set(view.camX, CAM_Y, CAM_Z)
    camera.fov = (2 * Math.atan(H / (2 * view.k * 8)) * 180) / Math.PI
    camera.aspect = W / H
    camera.setViewOffset(W, H, W / 2 - view.cx, H / 2 - view.cy, W, H)
    camera.updateMatrixWorld()
  }
  const toWorld = (w, x, y, z) => v(w.camX + (x - w.cx) / pxPerUnit(w, z), CAM_Y - (y - w.cy) / pxPerUnit(w, z), z)
  /* The middle of an element, on the canvas. */
  function middle(el) {
    const c = canvas.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return [r.left - c.left + r.width / 2, r.top - c.top + r.height / 2]
  }

  /* Call after the sizes in s, or the canvas's place, have changed. */
  function fit() {
    if (host !== s.host) {
      host = s.host
      p = host === 'end' ? 0 : s.goal
      pointed = watched = null
      aim.copy(FACE)
      if (host === 'room' && !on) setLamp(true)
    }
    W = canvas.clientWidth || W
    H = canvas.clientHeight || H
    ratio = full
    renderer.setPixelRatio(full)
    renderer.setSize(W, H, false)
    lamp.fit(s.phone)
    const { pic, views } = s
    const end = views[1]
    centre.copy(toWorld(end, pic.x + pic.w / 2, pic.y + pic.h / 2, -2.27))
    picture.mesh.position.copy(centre)
    picture.mesh.scale.setScalar(pic.h / pxPerUnit(end, -2.27))
    corners.forEach((c, i) => c.copy(toWorld(end, pic.x + (i === 1 || i === 2 ? pic.w : 0), pic.y + (i > 1 ? pic.h : 0), -2.26)))
    // Under the picture: the books, clear of the lamp, then the things of the project.
    const left = Math.max(2.35, toWorld(end, pic.x, 0, 0.35).x + 0.05)
    const right = toWorld(end, s.W - 12, 0, 0.35).x
    const size = clamp((right - left) / (books.width + 2.1), [0.6, 1])
    books.row.position.x = left
    books.row.scale.setScalar(size)
    const propSize = clamp((right - left - books.width * size - 0.2) / 1.75, [0.45, 0.95])
    props.root.scale.setScalar(propSize)
    props.root.position.set(left + books.width * size + 0.15 + 0.98 * propSize, 0, 0.2)
    const room = host === 'room'
    if (room) bounce.position.set(centre.x - 1, centre.y - 1.2, 0.8)
    else bounce.position.set(-1.5, 1.5, 3)
    furniture.forEach((o) => (o.visible = room))
    if (room) figure.group.position.set(0, 0.9, -1.25)
    else peek = peekV = 0
    if (room) {
      const c = canvas.getBoundingClientRect()
      const r = title.getBoundingClientRect()
      titleBox = { x: r.left - c.left, y: r.top - c.top + s.top, w: r.width, h: r.height }
    }
    placed = ''
    sunAt = NaN
    last = 0
    if (born) tick(performance.now())
  }

  function wake() {
    if (!request && onScreen && born && !dead) request = requestAnimationFrame(tick)
  }
  function tick(now) {
    cancelAnimationFrame(request)
    request = 0
    if (dead) return
    const gap = last ? Math.max(0, now - last) : 16 // a frame drawn by hand can be newer than the next one's clock
    last = now
    const delta = Math.min(gap, 60) / 1000
    const still = s.still()
    const by = (speed) => (still ? 1 : 1 - Math.exp(-delta * speed))
    const room = host === 'room'
    const goal = room ? s.goal : 0
    const index = room ? s.index : -1

    if (goal > 0.3 && !on) setLamp(true)
    p = toward(p, goal, by(13), 0.0008)
    const t = ramp(0.04, 0.96, p)
    const swing = ramp(0.1, 0.72, p)
    const circle = ramp(0.26, 0.44, p)
    const open = ramp(0.42, 0.66, p)
    const focus = ramp(0.4, 0.7, p) // early, so you can tell what it is while it still grows
    frame(t)

    // What the lamp lights: the headline first, then him or the spot under the pointer, then the wall.
    if (intro && now - born > 1500) intro = 0
    const target = FACE.clone()
    const fresh = pointed && !still && now - pointedAt < 5000
    if (intro && room) target.copy(titlePoint())
    else if (fresh) target.lerp(pointed, 0.88)
    aim.lerp(target, by(intro ? 9 : 4.2))
    const aimMoving = aim.distanceTo(target) > 0.004
    if (!aimMoving) aim.copy(target)
    const mark = aim.clone().lerp(centre, swing)
    const key = `${mark.x.toFixed(3)} ${mark.y.toFixed(3)} ${p.toFixed(4)} ${lamp.home.x} ${lamp.home.y}`
    if (key !== placed) {
      placed = key
      dirty = true
      lamp.place(mark, swing, corners)
    }

    const dayGoal = s.dark() ? 0 : 1
    lights = still ? dayGoal : lights + clamp(dayGoal - lights, [-delta / 0.95, delta / 0.95])
    const day = ramp(0, 1, lights)
    const powerGoal = on && now - born > (still ? 0 : 280) ? 1 : 0
    power = toward(power, powerGoal, by(16))

    // Changing pictures: the lens goes soft, the picture changes, the lens comes back.
    if (index >= 0 && index !== shown && slide >= 1) {
      from = shown
      shown = index
      slide = 0
    }
    slide = still ? 1 : Math.min(1, slide + delta / 0.62)
    picture.show(from, shown, ramp(0.35, 0.65, slide))
    const defocus = Math.sin(Math.PI * slide) ** 1.2
    const { u } = picture
    u.on.value = circle * power
    u.open.value = open
    u.blur.value = slide < 1 ? Math.max(1 - focus, defocus * 0.75) : 1 - focus
    u.day.value = day
    u.scale.value = (s.views[1].k / view.k) * mix(0.75, 1, circle)
    picture.mesh.visible = circle > 0
    const far = p > 0.12 // the far end of the desk is out of sight in the hero
    books.row.visible = props.root.visible = far
    const active = p > 0.6 ? index : -1
    const booksMoving = far && books.pull(active, by(8))
    const propsMoving = far && props.step(active, delta, still)

    // He looks at the pointer; without one, at what the lamp lights.
    const idle = still || now - pointedAt > 2600
    if (intro) lookGoal.set(-0.9, 0.35)
    else if (watched) lookGoal.copy(eyesTo(...middle(watched)))
    else if (idle && room) lookGoal.set(0.95 * swing, 0.75 * swing)
    else if (idle) lookGoal.copy(eyesTo(...middle(s.rest)))
    look.x = toward(look.x, lookGoal.x, by(7), 0.003)
    look.y = toward(look.y, lookGoal.y, by(7), 0.003)
    // At the end he leans in from the side of the page, just his head, with a little bounce.
    const peekGoal = !room && s.peek ? 1 : 0
    const peeking = !room && (peek !== peekGoal || peekV !== 0)
    if (peeking) {
      for (let i = 0; i < 2; i++) {
        peekV += ((peekGoal - peek) * 90 - peekV * 12) * (delta / 2)
        peek += peekV * (delta / 2)
      }
      if (still || (Math.abs(peekGoal - peek) < 0.0015 && Math.abs(peekV) < 0.01)) {
        peek = peekGoal
        peekV = 0
      }
    }
    if (!room) figure.group.position.set(LEAN.x + (1 - peek) * 1.7, LEAN.y, -1.25)
    const tilt = room ? 0 : LEAN.tilt
    const c = Math.cos(tilt) // his head is tilted, so where he looks is turned back by as much
    const n = Math.sin(tilt)
    const blink = blinkAt ? (now - blinkAt) / 150 : 1
    if (blink >= 1) blinkAt = 0
    figure.look(look.x * c + look.y * n, look.y * c - look.x * n, blinkAt ? 0.08 + 0.92 * Math.abs(blink * 2 - 1) : 1, t * 0.1, tilt)

    plaster.color.copy(NIGHT.wall).lerp(DAY.wall, day)
    sky.color.copy(NIGHT.sky).lerp(DAY.sky, day)
    sky.groundColor.copy(NIGHT.ground).lerp(DAY.ground, day)
    figure.skin.color.copy(NIGHT.skin).lerp(DAY.skin, day)
    sky.intensity = mix(1.25, 2.15, day)
    moon.intensity = mix(1.7, 0, day)
    sun.intensity = mix(0, 1.7, day)
    screenLight.intensity = room ? mix(4.5, 1.5, day) * (1 - 0.6 * swing) : 0
    bounce.intensity = !room ? mix(9, 0, day) : open * power * mix(16, 2, day) * (1 - defocus * 0.45)
    lamp.light(room ? power : 0, day, swing, open, circle)

    // Sun shadows change only when the view moves along the desk, or something lands on it.
    const sunKey = Math.round(t * 40) + (propsMoving || booksMoving ? (frames % 1000) * 1e-4 : 0)
    if (day > 0.01 && sunKey !== sunAt) {
      sunAt = sunKey
      sun.position.set(-4.5 + 4 * t, 6, 6.5)
      sun.target.position.set(4 * t, 0, 0)
      sun.shadow.needsUpdate = true
    }
    const busy =
      p !== goal || aimMoving || (intro && room) || lights !== dayGoal || power !== powerGoal || now - born < 400 || slide < 1 ||
      (index >= 0 && index !== shown) || booksMoving || propsMoving || Math.abs(look.x - lookGoal.x) > 0.003 || Math.abs(look.y - lookGoal.y) > 0.003 || peeking
    // The lamp's own shadows: every other frame while it moves, and always the last one.
    if (dirty && (!busy || frames % 2 === 0)) {
      lamp.shadow.needsUpdate = true
      dirty = false
    }

    // The same light on the real headline.
    if (room && s.top < H * 0.8 && titleBox) {
      const hit = lamp.head.clone().addScaledVector(lamp.facing, (-2.3 - lamp.head.z) / Math.min(lamp.facing.z, -0.05))
      const f = pxPerUnit(view, -2.3)
      setCss(title, '--lx', `${Math.round(view.cx + (hit.x - view.camX) * f - titleBox.x)}px`)
      setCss(title, '--ly', `${Math.round(view.cy - (hit.y - CAM_Y) * f - titleBox.y + s.top)}px`)
      setCss(title, '--lr', `${Math.round(power * 1.5 * view.k)}px`)
    }
    // The room ends softly once the work is over.
    const m0 = room ? H - s.leave * 0.095 * H : H
    canvas.classList.toggle('cut', m0 < H)
    if (m0 < H) {
      setCss(canvas, '--m0', `${Math.round(m0)}px`)
      setCss(canvas, '--m1', `${Math.round(H)}px`)
    }

    const sharp = busy && !still ? quick : full
    if (sharp !== ratio) {
      ratio = sharp
      renderer.setPixelRatio(sharp)
    }
    renderer.render(scene, camera)
    if (!frames++) onLive()
    // On a slow machine, soften while moving rather than stutter.
    if (busy && gap > 24 && gap < 150) {
      if (++slow > 16 && quick > 0.7) {
        quick = Math.max(0.7, quick - 0.15)
        slow = 0
      }
    } else if (slow > 0) slow -= 0.5
    if (busy || dirty || blinkAt) wake()
    else last = 0
  }

  const titlePoint = () => (titleBox ? toWorld(s.views[0], titleBox.x + titleBox.w * 0.5, titleBox.y + titleBox.h * 0.55, -2.3) : v(-3, 2.4, -2.3))
  function eyesTo(x, y) {
    const e = (host === 'room' ? v(0, 0.75, -0.7) : figure.group.position.clone()).project(camera)
    return new Vector2(clamp(((x / W) * 2 - 1 - e.x) * 1.5, [-1, 1]), clamp((1 - (y / H) * 2 - e.y) * 1.5, [-1, 1]))
  }
  function setLamp(value) {
    if (on === value) return
    on = value
    onLamp(on)
    wake()
  }

  const listeners = new AbortController()
  const { signal } = listeners
  const listen = (target, type, fn, more) => target.addEventListener(type, fn, { signal, passive: true, ...more })
  const ray = new Raycaster()
  const pointer = new Vector2()
  const wallPlane = new Plane(v(0, 0, 1), 2.3)
  const reach = new Plane(v(0, 0, 1), -lamp.home.z)
  const inHero = () => s.goal < 0.5
  function aimRay(event) {
    const r = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - r.left) / r.width) * 2 - 1, 1 - ((event.clientY - r.top) / r.height) * 2)
    ray.setFromCamera(pointer, camera)
  }
  const overLamp = () => host === 'room' && ray.intersectObjects(lamp.parts, true).length > 0
  let restTimer
  listen(window, 'pointermove', (event) => {
    if (!onScreen || (s.still() && !grab)) return
    aimRay(event)
    if (grab?.id === event.pointerId) {
      if (Math.hypot(event.clientX - grab.x, event.clientY - grab.y) > 4) grab.moved = true
      const at = grab.moved && ray.ray.intersectPlane(reach, v(0, 0, 0))
      if (at) lamp.home.set(at.x + grab.dx, at.y + grab.dy, lamp.home.z)
      pointedAt = -1e9
    } else {
      if (event.pointerType === 'touch') return
      canvas.style.cursor = event.target === canvas && overLamp() ? (inHero() ? 'grab' : 'pointer') : ''
      pointedAt = performance.now()
      const hit = ray.ray.intersectPlane(wallPlane, v(0, 0, 0))
      // Over him, or low and to his right, the lamp lights him. Above his hair it lights the drawing.
      if (hit) pointed = hit.x > -1.15 && hit.y < 2.1 ? null : v(clamp(hit.x, [-5, 1.1]), clamp(hit.y, [0.4, 3.6]), -2.3)
      clearTimeout(restTimer)
      restTimer = setTimeout(wake, 5050)
    }
    lookGoal.copy(eyesTo(((pointer.x + 1) / 2) * W, ((1 - pointer.y) / 2) * H))
    wake()
  })
  listen(canvas, 'pointerdown', (event) => {
    if (event.button || grab) return
    aimRay(event)
    if (!overLamp()) return
    if (!inHero()) return onNext()
    const at = ray.ray.intersectPlane(reach, v(0, 0, 0))
    grab = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: lamp.home.x - at.x, dy: lamp.home.y - at.y }
    canvas.setPointerCapture(event.pointerId)
    canvas.style.cursor = 'grabbing'
  })
  const release = (event) => {
    if (grab?.id !== event.pointerId) return
    if (!grab.moved && event.type === 'pointerup') setLamp(!on)
    grab = null
    canvas.style.cursor = ''
  }
  listen(canvas, 'pointerup', release)
  listen(canvas, 'pointercancel', release)
  // A finger on the lamp moves it; anywhere else it scrolls the page.
  listen(
    canvas,
    'touchstart',
    (event) => {
      aimRay(event.touches[0])
      if (event.touches.length === 1 && inHero() && overLamp()) event.preventDefault()
    },
    { passive: false },
  )
  listen(
    canvas,
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      if (!dead) onLost()
    },
    { passive: false },
  )
  const sight = new IntersectionObserver((e) => {
    onScreen = e[e.length - 1].isIntersecting
    last = 0
    wake()
  })
  sight.observe(canvas)
  listen(document, 'visibilitychange', () => {
    last = 0
    wake()
  })
  let blinkTimer
  function planBlink() {
    blinkTimer = setTimeout(() => {
      if (onScreen && !document.hidden && !s.still()) {
        blinkAt = performance.now()
        wake()
      }
      planBlink()
    }, 2600 + Math.random() * 3200)
  }
  planBlink()

  function stop() {
    if (dead) return
    dead = true
    cancelAnimationFrame(request)
    clearTimeout(blinkTimer)
    clearTimeout(restTimer)
    listeners.abort()
    sight.disconnect()
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose?.()
      if (o.isLight) o.dispose()
    })
    renderer.dispose()
    renderer.forceContextLoss()
  }

  fit()
  frame(0)
  onStep()
  await renderer.compileAsync(scene, camera)
  await quiet()
  if (dead) return { stop }
  born = performance.now()
  setTimeout(wake, 300)
  setTimeout(wake, 1520)
  /* Once the hero is up, one unseen frame with everything in it, so nothing has to be sent to the graphics card in the middle of a scroll. */
  function warm() {
    if (dead) return
    props.root.traverse((o) => (o.visible = true))
    books.row.visible = picture.mesh.visible = true
    scene.traverse((o) => o.isMesh && (o.frustumCulled = false))
    renderer.render(scene, camera)
    scene.traverse((o) => o.isMesh && (o.frustumCulled = o.geometry !== lamp.sides))
    tick(performance.now())
  }
  // The project pictures come after the first frame, so the hero is not kept waiting.
  const urls = PROJECTS.map((n) => ASSETS[n])
  const arrived = (map, i) => {
    if (dead) return
    renderer.initTexture(map)
    if (PROJECTS[i] === 'wearism') props.show(map.image)
    wake()
    return new Promise((r) => setTimeout(r, 120))
  }
  setTimeout(() => picture.load(urls, arrived).then(warm).catch(console.error), s.goal > 0 ? 0 : 1900)

  return {
    wake,
    fit,
    stop,
    toggle: () => setLamp(!on),
    watch(el) {
      watched = el || null
      wake()
    },
    /* Jump to the scroll position without travelling, after a case page closes. */
    settle() {
      p = host === 'end' ? 0 : s.goal
      if (s.index >= 0) shown = from = s.index
      slide = 1
      tick(performance.now())
    },
    stats: () => ({ frames, p, lights, host, shown, slide, ratio, quick, calls: renderer.info.render.calls }),
    lampAt: () => {
      const q = lamp.head.clone().project(camera)
      const r = canvas.getBoundingClientRect()
      return [r.left + ((q.x + 1) / 2) * W, r.top + ((1 - q.y) / 2) * H]
    },
  }
}
