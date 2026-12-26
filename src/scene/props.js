/* The things on the desk: one small set per project, taken from the borderless desk try. */
import * as T from 'three'
import { add, box, group, paint, tube } from './things.js'

const v2 = (x, y) => new T.Vector2(x, y)
const v3 = (x, y, z) => new T.Vector3(x, y, z)
function picture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const extrude = (shape, depth, bevel = 0.012) =>
  new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 18 }).translate(0, 0, -depth / 2)
const bend = (points, r, n = 40) => new T.TubeGeometry(new T.CatmullRomCurve3(points), n, r, 10)
const flat = (map) => paint('#fff', 0.7, 0, { map })

/* MillOS: an elevation on a drafting board, rolled sheets, a scale ruler, a pencil. */
function millos(g) {
  const sheet = picture(640, 440, (c, w, h) => {
    c.fillStyle = '#f6f3ea'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#28323a'
    c.lineWidth = 5
    const x = 70, right = 570
    c.strokeRect(x, 80, right - x, 90)
    c.strokeRect(x, 250, right - x, 110)
    c.lineWidth = 3
    for (let i = 1; i < 5; i++) {
      const at = x + i * 100
      c.beginPath(); c.moveTo(at, 80); c.lineTo(at, 170); c.moveTo(at, 250); c.lineTo(at, 360); c.stroke()
    }
    c.setLineDash([9, 8]); c.lineWidth = 2
    for (let i = 0; i < 5; i++) {
      const a = x + i * 100
      c.beginPath(); c.moveTo(a, 80); c.lineTo(a + 100, 125); c.lineTo(a, 170); c.stroke()
    }
    c.setLineDash([])
    c.fillStyle = '#1f8a70'; c.fillRect(x, 238, right - x, 12)
    c.strokeStyle = '#d9522a'; c.lineWidth = 7
    c.beginPath(); c.moveTo(x, 40); c.lineTo(right, 40); c.moveTo(x, 26); c.lineTo(x, 54); c.moveTo(right, 26); c.lineTo(right, 54); c.stroke()
    c.strokeStyle = '#2b74c9'; c.beginPath(); c.moveTo(x, 400); c.lineTo(x + 300, 400); c.stroke()
  })
  const board = group(g, 0.02, 0.02, -0.12, -0.12)
  const face = group(board)
  face.rotation.x = -0.62
  add(face, box(0.92, 0.62, 0.035, 0.012), paint('#b98a5c', 0.6), 0, 0.31)
  add(face, new T.PlaneGeometry(0.82, 0.56), flat(sheet), 0, 0.315, 0.0185, false).receiveShadow = true
  add(face, box(0.92, 0.035, 0.07, 0.01), paint('#8d6238', 0.6), 0, 0.02, 0.04)
  const paper = paint('#efe9da', 0.85), core = paint('#b9b09c', 0.9), band = paint('#d9522a', 0.6)
  for (const [x, y, z, turn] of [[-0.68, 0.06, 0.12, 0.5], [-0.8, 0.06, 0.02, 0.42], [-0.74, 0.16, 0.07, 0.47]]) {
    const roll = group(g, x, y, z, turn)
    add(roll, tube(0.056, 0.056, 0.6, 28), paper).rotation.x = Math.PI / 2
    add(roll, tube(0.034, 0.034, 0.604, 20), core).rotation.x = Math.PI / 2
    add(roll, tube(0.058, 0.058, 0.03, 28), band).rotation.x = Math.PI / 2
  }
  const ticks = picture(1024, 64, (c, w, h) => {
    c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#20282e'
    for (let i = 0; i <= 64; i++) c.fillRect(i * 16, 0, 3, i % 8 ? (i % 4 ? 20 : 32) : 48)
    c.fillStyle = '#c4502c'; c.fillRect(0, 56, w, 8)
  })
  const ruler = group(g, 0.22, 0.045, 0.34, 0.16)
  const prism = add(ruler, new T.CylinderGeometry(0.062, 0.062, 0.98, 3, 1).rotateZ(Math.PI / 2), paint('#e9e4d6', 0.6))
  prism.rotation.x = Math.PI / 6 + Math.PI / 2
  add(ruler, new T.PlaneGeometry(0.97, 0.1), flat(ticks), 0, 0.0155, 0.028, false).rotation.x = -Math.PI / 6
  const pencil = group(g, -0.36, 0.016, 0.4, -0.3)
  add(pencil, tube(0.014, 0.014, 0.36, 6), paint('#e0a23c', 0.5)).rotation.z = Math.PI / 2
  add(pencil, new T.ConeGeometry(0.014, 0.05, 6), paint('#3b2b20', 0.6), 0.205).rotation.z = -Math.PI / 2
}

/* Olli Insure: a policy folder, a small umbrella over a coffee, a payment card. */
function olli(g) {
  const plum = paint('#a92bb0', 0.55, 0, { side: T.DoubleSide }), light = paint('#f3e6f4', 0.6, 0, { side: T.DoubleSide })
  const folder = group(g, -0.52, 0.012, -0.05, 0.22)
  const lean = group(folder)
  lean.rotation.x = -0.36
  add(lean, box(0.62, 0.5, 0.02, 0.012), plum, 0, 0.25, -0.03)
  add(lean, box(0.2, 0.06, 0.02, 0.01), plum, -0.18, 0.52, -0.03)
  const policy = picture(420, 330, (c, w, h) => {
    c.fillStyle = '#fbfbfa'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#c9ced3'
    ;[70, 110, 150, 190].forEach((y, i) => c.fillRect(170, y, [200, 170, 200, 120][i], 13))
    c.fillStyle = '#a92bb0'
    c.beginPath(); c.moveTo(95, 60); c.lineTo(145, 78); c.lineTo(145, 125); c.quadraticCurveTo(142, 170, 95, 192); c.quadraticCurveTo(48, 170, 45, 125); c.lineTo(45, 78); c.fill()
    c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'
    c.beginPath(); c.moveTo(72, 124); c.lineTo(90, 142); c.lineTo(120, 104); c.stroke()
    c.strokeStyle = '#28323a'; c.lineWidth = 6
    c.beginPath(); c.moveTo(180, 270); c.bezierCurveTo(210, 220, 215, 310, 245, 262); c.bezierCurveTo(260, 235, 270, 300, 320, 256); c.stroke()
  })
  add(lean, box(0.57, 0.45, 0.012, 0.004), paint('#fff', 0.8), 0.01, 0.255, -0.01)
  add(lean, new T.PlaneGeometry(0.55, 0.43), flat(policy), 0.01, 0.255, -0.003, false).receiveShadow = true
  const front = group(lean, 0, 0, 0.0)
  front.rotation.x = 0.13
  add(front, box(0.62, 0.17, 0.016, 0.01), plum, 0, 0.085, 0.012)

  /* Open umbrella, tipped over so it rests on its rim. */
  const umbrella = group(g, 0.34, 0.3, -0.02, -0.25)
  const tip = group(umbrella)
  tip.rotation.set(0.62, 0, -0.5)
  const R = 0.42, GORES = 8, RINGS = 10, STEPS = 6
  for (let s = 0; s < GORES; s++) {
    const pos = [], index = []
    for (let r = 0; r <= RINGS; r++)
      for (let a = 0; a <= STEPS; a++) {
        const t = r / RINGS, f = a / STEPS, angle = ((s + f) / GORES) * Math.PI * 2
        const sag = Math.sin(f * Math.PI)
        const radius = R * Math.sin(t * 1.25) / Math.sin(1.25) * (1 - 0.07 * sag * t)
        pos.push(Math.cos(angle) * radius, 0.24 * Math.cos(t * 1.45) + 0.035 * sag * t * t, Math.sin(angle) * radius)
      }
    for (let r = 0; r < RINGS; r++)
      for (let a = 0; a < STEPS; a++) {
        const i = r * (STEPS + 1) + a
        index.push(i, i + 1, i + STEPS + 1, i + 1, i + STEPS + 2, i + STEPS + 1)
      }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geometry.setIndex(index)
    geometry.computeVertexNormals()
    add(tip, geometry, s % 2 ? light : plum)
  }
  const steel = paint('#c3c9ce', 0.35, 0.3), wood = paint('#8d5a33', 0.5)
  add(tip, tube(0.011, 0.011, 0.6, 10), steel, 0, -0.03)
  add(tip, new T.ConeGeometry(0.016, 0.06, 12), steel, 0, 0.27)
  add(tip, bend([v3(0, -0.3, 0), v3(0, -0.38, 0), v3(0.03, -0.43, 0), v3(0.08, -0.43, 0), v3(0.1, -0.38, 0)], 0.02), wood)

  const card = group(g, -0.12, 0.012, 0.36, 0.3)
  add(card, box(0.32, 0.014, 0.2, 0.006), paint('#24343c', 0.4))
  add(card, box(0.322, 0.004, 0.035, 0.001), paint('#0e1417', 0.5), 0, 0.007, -0.05)
  add(card, box(0.05, 0.004, 0.038, 0.001), paint('#e2b659', 0.35, 0.3), -0.09, 0.007, 0.015)
}

function shirt() {
  const s = new T.Shape()
  s.moveTo(-0.065, 0.2)
  s.quadraticCurveTo(0, 0.145, 0.065, 0.2)
  s.lineTo(0.13, 0.18)
  s.lineTo(0.235, 0.06)
  s.lineTo(0.17, 0.005)
  s.lineTo(0.128, 0.05)
  s.lineTo(0.135, -0.2)
  s.quadraticCurveTo(0, -0.215, -0.135, -0.2)
  s.lineTo(-0.128, 0.05)
  s.lineTo(-0.17, 0.005)
  s.lineTo(-0.235, 0.06)
  s.lineTo(-0.13, 0.18)
  s.closePath()
  return s
}
/* Wearism: a small rail of clothes, a folded pile, and the app on a phone. */
function wearism(g, { look }) {
  const steel = paint('#3b4348', 0.4, 0.3), rail = group(g, -0.3, 0, -0.14, 0.1)
  for (const x of [-0.52, 0.52]) {
    add(rail, tube(0.013, 0.013, 0.62, 12), steel, x, 0.31)
    add(rail, box(0.03, 0.025, 0.3, 0.01), steel, x, 0.013)
  }
  add(rail, tube(0.013, 0.013, 1.1, 12).rotateZ(Math.PI / 2), steel, 0, 0.61)
  const tee = extrude(shirt(), 0.03, 0.016), hook = bend([v3(0, 0.17, 0), v3(0, 0.215, 0), v3(0.022, 0.24, 0), v3(0, 0.262, 0), v3(-0.02, 0.245, 0)], 0.006, 24)
  ;[['#7c2229', -0.33, 0.62], ['#d9cdb8', -0.1, 0.5], ['#3d5f86', 0.13, 0.42], ['#2b2523', 0.35, 0.5]].forEach(([color, x, turn]) => {
    const h = group(rail, x, 0.36, 0, turn)
    add(h, tee, paint(color, 0.9))
    add(h, hook, steel)
  })
  const pile = group(g, 0.42, 0, 0.16, -0.25)
  ;['#8aa3b8', '#efe9dd', '#b8593a'].forEach((color, i) => {
    const m = paint(color, 0.92)
    const f = group(pile, (i % 2) * 0.012, 0.035 + i * 0.066, 0, (i - 1) * 0.06)
    add(f, box(0.36, 0.034, 0.27, 0.016), m, 0, 0.016)
    add(f, box(0.365, 0.034, 0.275, 0.016), m, 0, -0.016)
    if (i === 2) add(f, new T.TorusGeometry(0.06, 0.014, 10, 24, Math.PI * 1.35).rotateX(-Math.PI / 2).rotateY(-0.55), m, 0, 0.036, -0.03)
  })
  const phone = group(g, 0.02, 0.01, 0.34, -0.12)
  const lean = group(phone)
  lean.rotation.x = -0.3
  add(lean, box(0.225, 0.44, 0.026, 0.013), paint('#101317', 0.3), 0, 0.22)
  add(lean, new T.PlaneGeometry(0.2, 0.415), new T.MeshBasicMaterial({ map: look, color: '#e8e8e8' }), 0, 0.22, 0.0138, false)
  add(phone, box(0.12, 0.06, 0.09, 0.02), paint('#b98a5c', 0.6), 0, 0.03, -0.06)
}

/* Toolvio: a toolbox, a wrench, and a phone in a rubber case. */
function toolvio(g) {
  const blue = paint('#2458b8', 0.45, 0.1), deep = paint('#163a80', 0.5, 0.1), steel = paint('#b9c1c7', 0.32, 0.35), black = paint('#1a1e21', 0.6)
  const kit = group(g, -0.34, 0, -0.1, 0.24)
  add(kit, box(0.86, 0.26, 0.38, 0.03), blue, 0, 0.13)
  add(kit, box(0.88, 0.05, 0.4, 0.02), deep, 0, 0.27)
  const lid = new T.Shape([v2(-0.19, 0), v2(0.19, 0), v2(0.12, 0.1), v2(-0.12, 0.1)])
  add(kit, extrude(lid, 0.82, 0.012).rotateY(Math.PI / 2), blue, 0, 0.3)
  add(kit, bend([v3(-0.2, 0.4, 0), v3(-0.19, 0.49, 0), v3(-0.13, 0.52, 0), v3(0.13, 0.52, 0), v3(0.19, 0.49, 0), v3(0.2, 0.4, 0)], 0.02), black)
  for (const x of [-0.24, 0.24]) {
    add(kit, box(0.09, 0.11, 0.025, 0.01), steel, x, 0.25, 0.2)
    add(kit, box(0.05, 0.03, 0.03, 0.008), black, x, 0.225, 0.212)
  }
  const w = new T.Shape()
  w.absarc(0.27, 0, 0.075, 0.62, Math.PI * 2 - 0.62, false)
  w.lineTo(0.275, -0.02); w.lineTo(0.275, 0.02); w.closePath()
  const wrench = group(g, 0.12, 0.022, 0.38, 0.22)
  const jaw = extrude(w, 0.022, 0.006).rotateX(-Math.PI / 2)
  add(wrench, jaw, steel)
  add(wrench, box(0.44, 0.03, 0.055, 0.012), steel, 0, 0.003)
  add(wrench, new T.TorusGeometry(0.052, 0.021, 12, 28).rotateX(Math.PI / 2), steel, -0.25, 0)
  const screen = picture(300, 540, (c) => {
    c.fillStyle = '#f4f6f9'; c.fillRect(0, 0, 300, 540)
    c.fillStyle = '#1746ab'; c.fillRect(0, 0, 300, 150)
    c.fillStyle = '#fff'; c.fillRect(24, 44, 150, 18)
    c.fillStyle = '#3f69c6'; c.fillRect(24, 92, 252, 12); c.fillStyle = '#fff'; c.fillRect(24, 92, 90, 12)
    c.fillStyle = '#ffe3a6'; c.beginPath(); c.roundRect(18, 126, 264, 62, 14); c.fill()
    c.fillStyle = '#6a4300'; c.fillRect(40, 150, 140, 13)
    ;['#ffcfb0', '#bcd3fb', '#d5c8f6'].forEach((tone, i) => {
      const y = 212 + i * 98
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(18, y, 264, 82, 14); c.fill()
      c.fillStyle = tone; c.beginPath(); c.roundRect(32, y + 16, 50, 50, 12); c.fill()
      c.fillStyle = '#28323a'; c.fillRect(98, y + 22, 120, 12); c.fillStyle = '#aeb6bc'; c.fillRect(98, y + 48, 84, 10)
    })
  })
  const phone = group(g, 0.5, 0.012, 0.12, -0.3)
  const lean = group(phone)
  lean.rotation.x = -0.32
  add(lean, box(0.285, 0.5, 0.055, 0.026), paint('#e07b2e', 0.75), 0, 0.25)
  for (const x of [-0.13, 0.13]) for (const y of [0.03, 0.47]) add(lean, box(0.05, 0.075, 0.072, 0.02), black, x, y)
  add(lean, box(0.24, 0.45, 0.01, 0.005), black, 0, 0.25, 0.025)
  add(lean, new T.PlaneGeometry(0.215, 0.387), new T.MeshBasicMaterial({ map: screen, color: '#e8e8e8' }), 0, 0.25, 0.0315, false)
  add(phone, box(0.14, 0.07, 0.1, 0.02), black, 0, 0.035, -0.08)
}

/* Each set springs up part by part when its project is on the wall. */
export function makeProps(scene) {
  // The phone in the Wearism set shows the middle screen of the project picture, once that has loaded.
  const look = picture(270, 540, (c, w, h) => {
    c.fillStyle = '#f2f2f2'
    c.fillRect(0, 0, w, h)
  })
  const root = group(scene)
  const sets = [millos, olli, wearism, toolvio].map((make) => {
    const set = group(root)
    make(set, { look })
    set.visible = false
    return { set, parts: set.children.map((part, i) => ({ part, y: part.position.y, s: 0, v: 0, wait: i * 0.06 })), at: 0 }
  })
  return {
    root,
    show(image) {
      const c = look.image.getContext('2d')
      const { width: w, height: h } = image
      c.drawImage(image, w * 0.378, h * 0.12, w * 0.244, h * 0.83, 0, 0, 270, 540)
      look.needsUpdate = true
    },
    /* Returns true while anything still moves. */
    step(active, delta, still) {
      let busy = false
      sets.forEach(({ set, parts }, i) => {
        const on = i === active
        const own = sets[i]
        own.at = on ? own.at + delta : 0
        let seen = false
        for (const q of parts) {
          const goal = on && (still || own.at > q.wait + 0.12) ? 1 : 0
          if (still) {
            q.s = goal
            q.v = 0
          } else if (goal) {
            for (let n = 0; n < 2; n++) {
              q.v += ((1 - q.s) * 190 - q.v * 17) * (delta / 2)
              q.s += q.v * (delta / 2)
            }
          } else {
            q.v = 0
            q.s = Math.max(0, q.s - delta * 7)
          }
          if (Math.abs(q.s - goal) < 0.002 && Math.abs(q.v) < 0.02) q.s = goal
          if (q.s !== goal || (on && !goal)) busy = true
          if (q.s > 0.002) seen = true
          q.part.visible = q.s > 0.002
          q.part.scale.setScalar(Math.max(q.s, 0.001))
          q.part.position.y = q.y + (1 - Math.min(q.s, 1)) * 0.25
        }
        set.visible = seen
      })
      return busy
    },
  }
}
