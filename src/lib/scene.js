/* The stack: five plates and one closed loop of light running through them. */
import {
  BufferGeometry,
  Color,
  CurvePath,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  HemisphereLight,
  LineBasicMaterial,
  LineCurve3,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Path,
  QuadraticBezierCurve3,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Shape,
  TubeGeometry,
  VSMShadowMap,
  Vector3,
  WebGLRenderer,
} from 'three'

const DIAGONAL = Math.SQRT1_2

/* A rounded square with two slots, so a plate can slide without cutting the loop. */
function plateGeometry(G) {
  const half = G.half
  const radius = G.rad
  const outline = new Shape()
  outline.moveTo(-half + radius, -half)
  outline.lineTo(half - radius, -half)
  outline.quadraticCurveTo(half, -half, half, -half + radius)
  outline.lineTo(half, half - radius)
  outline.quadraticCurveTo(half, half, half - radius, half)
  outline.lineTo(-half + radius, half)
  outline.quadraticCurveTo(-half, half, -half, half - radius)
  outline.lineTo(-half, -half + radius)
  outline.quadraticCurveTo(-half, -half, -half + radius, -half)

  /* Along the slide axis u, the loop sits at +-slot; the hole reaches back by the slide. */
  function slot(loopAt) {
    const hole = new Path()
    const from = loopAt - G.slide
    const to = loopAt
    const width = 0.115
    const steps = 12
    const points = []
    for (let i = 0; i <= steps; i++) {
      const angle = Math.PI / 2 + (Math.PI * i) / steps
      points.push([from + Math.cos(angle) * width, Math.sin(angle) * width])
    }
    for (let i = 0; i <= steps; i++) {
      const angle = -Math.PI / 2 + (Math.PI * i) / steps
      points.push([to + Math.cos(angle) * width, Math.sin(angle) * width])
    }
    points.forEach(([u, v], i) => {
      const x = (u - v) * DIAGONAL
      const y = (u + v) * DIAGONAL
      if (i) hole.lineTo(x, y)
      else hole.moveTo(x, y)
    })
    hole.closePath()
    return hole
  }
  outline.holes.push(slot(G.slot), slot(-G.slot))

  const geometry = new ExtrudeGeometry(outline, { depth: G.thick, bevelEnabled: false, curveSegments: 14 })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, -G.thick, 0)
  return geometry
}

/* The line drawing on top of one plate: a faint engraving tells the layers apart. */
function engraving(G, layer) {
  const vertices = []

  function nearSlot(x, y) {
    const u = (x + y) * DIAGONAL
    const v = (y - x) * DIAGONAL
    return (
      Math.abs(v) < 0.24 && ((u > G.slot - G.slide - 0.24 && u < G.slot + 0.24) || (u > -G.slot - G.slide - 0.24 && u < -G.slot + 0.24))
    )
  }
  /* A line cut into short pieces, leaving out the pieces that would cross a slot. */
  function line(x1, y1, x2, y2) {
    const pieces = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.05))
    for (let i = 0; i < pieces; i++) {
      const x = x1 + ((x2 - x1) * i) / pieces
      const y = y1 + ((y2 - y1) * i) / pieces
      const nextX = x1 + ((x2 - x1) * (i + 1)) / pieces
      const nextY = y1 + ((y2 - y1) * (i + 1)) / pieces
      if (!nearSlot(x, y) && !nearSlot(nextX, nextY)) vertices.push(x, 0, -y, nextX, 0, -nextY)
    }
  }
  function rect(x1, y1, x2, y2) {
    line(x1, y1, x2, y1)
    line(x2, y1, x2, y2)
    line(x2, y2, x1, y2)
    line(x1, y2, x1, y1)
  }
  function circle(x, y, radius) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.2832
      const b = ((i + 1) / 14) * 6.2832
      line(x + Math.cos(a) * radius, y + Math.sin(a) * radius, x + Math.cos(b) * radius, y + Math.sin(b) * radius)
    }
  }

  const m = 1.28 // half the width of the drawing
  if (layer === 'data') {
    rect(-m, -m, m, m)
    for (let i = 1; i < 6; i++) line(-m, -m + (i * m) / 3, m, -m + (i * m) / 3)
    line(-0.55, -m, -0.55, m)
    line(0.4, -m, 0.4, m)
  }
  if (layer === 'backend') {
    for (let i = 0; i < 4; i++) {
      const y = -m + i * 0.34
      line(-m, y, 0.3 - i * 0.2, y)
      line(0.3 - i * 0.2, y, 0.75 - i * 0.2, y + 0.45)
      line(0.75 - i * 0.2, y + 0.45, 0.75 - i * 0.2, m - i * 0.3)
      circle(0.75 - i * 0.2, m - i * 0.3 + 0.06, 0.06)
    }
    for (let i = 0; i < 3; i++) {
      line(m, -m + i * 0.4, 1.02, -m + i * 0.4)
      circle(0.96, -m + i * 0.4, 0.06)
    }
  }
  if (layer === 'cloud') {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) circle(-m + (i * m * 2) / 7, -m + (j * m * 2) / 7, 0.045)
    }
  }
  if (layer === 'web') {
    rect(-m, -m, m, m)
    line(-m, m - 0.36, m, m - 0.36)
    for (let i = 0; i < 3; i++) circle(-m + 0.2 + i * 0.2, m - 0.18, 0.05)
    rect(-m + 0.22, -m + 0.22, -0.2, m - 0.62)
    for (let i = 0; i < 4; i++) line(0.1, -m + 0.3 + i * 0.4, m - 0.22, -m + 0.3 + i * 0.4)
  }
  if (layer === 'mobile') {
    rect(-m, -m, -0.35, m)
    rect(-m + 0.14, -m + 0.3, -0.49, m - 0.2)
    rect(0.35, -m, m, m)
    rect(0.49, -m + 0.3, m - 0.14, m - 0.2)
    line(-0.98, -m + 0.15, -0.65, -m + 0.15)
    line(0.65, -m + 0.15, 0.98, -m + 0.15)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  return geometry
}

/* The closed loop, in the plane that faces the camera. */
function loopPath(G) {
  const top = G.top - 0.3
  const bottom = G.bot + 0.2
  const x = G.slot
  const bend = 0.3
  const at = (u, y) => new Vector3(u * DIAGONAL, y, -u * DIAGONAL)
  const path = new CurvePath()
  const line = (from, to) => path.add(new LineCurve3(from, to))
  const curve = (from, control, to) => path.add(new QuadraticBezierCurve3(from, control, to))
  line(at(-x, bottom), at(-x, top))
  curve(at(-x, top), at(-x, top + bend), at(-x + bend, top + bend))
  line(at(-x + bend, top + bend), at(x - bend, top + bend))
  curve(at(x - bend, top + bend), at(x, top + bend), at(x, top))
  line(at(x, top), at(x, bottom))
  curve(at(x, bottom), at(x, bottom - bend), at(x - bend, bottom - bend))
  line(at(x - bend, bottom - bend), at(-x + bend, bottom - bend))
  curve(at(-x + bend, bottom - bend), at(-x, bottom - bend), at(-x, bottom))
  return path
}

const LOOP_VERTEX_SHADER = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const LOOP_FRAGMENT_SHADER =
  'varying vec2 vUv;uniform float t,on;uniform vec3 acc,off,hot;void main(){float d=fract(t-vUv.x*2.);float p=smoothstep(.72,1.,d);vec3 c=mix(off,mix(acc,hot,p),on);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'

export function makeStack(options) {
  const { G } = options
  const renderer = new WebGLRenderer({ canvas: options.canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60)
  const viewDirection = new Vector3(DIAGONAL * Math.cos(G.el), Math.sin(G.el), DIAGONAL * Math.cos(G.el))

  const geometry = plateGeometry(G)
  /* `slide`, `on` and `lit` are the current values; the `target` ones are where they are heading. */
  const plates = options.LAYERS.map((layer, i) => {
    const top = new MeshStandardMaterial({ roughness: 0.62, metalness: 0.08 })
    const side = new MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 })
    const mesh = new Mesh(geometry, [top, side])
    mesh.castShadow = mesh.receiveShadow = true
    const lines = new LineSegments(engraving(G, layer), new LineBasicMaterial({ transparent: true }))
    lines.position.y = 0.006
    mesh.add(lines)
    mesh.position.y = i * G.gap
    scene.add(mesh)
    return { layer, mesh, top, side, line: lines.material, slide: 0, on: 1, targetSlide: 0, targetOn: 1, lit: 0, targetLit: 0 }
  })

  const loopUniforms = {
    t: { value: 0 },
    on: { value: 1 },
    acc: { value: new Color() },
    off: { value: new Color() },
    hot: { value: new Color() },
  }
  const loop = new Mesh(
    new TubeGeometry(loopPath(G), 420, 0.042, 10, true),
    new ShaderMaterial({ uniforms: loopUniforms, vertexShader: LOOP_VERTEX_SHADER, fragmentShader: LOOP_FRAGMENT_SHADER }),
  )
  scene.add(loop)

  const skyLight = new HemisphereLight(0xffffff, 0xffffff, 1)
  const sunLight = new DirectionalLight(0xffffff, 1)
  sunLight.position.set(-2, 12, 3)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.set(512, 512)
  sunLight.shadow.radius = 9
  sunLight.shadow.blurSamples = 16
  sunLight.shadow.bias = -0.0015
  const shadowCamera = sunLight.shadow.camera
  shadowCamera.left = shadowCamera.bottom = -4.6
  shadowCamera.right = shadowCamera.top = 4.6
  shadowCamera.near = 1
  shadowCamera.far = 24
  sunLight.target.position.set(0, 2.6, 0)
  scene.add(skyLight, sunLight, sunLight.target)

  const colors = {}
  function theme() {
    for (const name of ['p-top', 'p-side', 'p-dim', 'p-dimside', 'p-line', 'acc', 'strong']) {
      colors[name] = new Color(options.css('--' + name))
    }
    const dark = new Color(options.css('--bg')).getHSL({}).l < 0.4
    skyLight.intensity = dark ? 2.3 : 2.25
    skyLight.groundColor.set(dark ? 0x59636a : 0xc9d0d5)
    sunLight.intensity = dark ? 2.2 : 1.15
    loopUniforms.acc.value.copy(colors.acc)
    loopUniforms.off.value.copy(colors.strong)
    loopUniforms.hot.value.set(dark ? 0xfff0e8 : 0xffb48f)
    renderer.shadowMap.needsUpdate = true
    paintPlates()
    requestFrame()
  }
  function paintPlates() {
    for (const plate of plates) {
      plate.top.color.copy(colors['p-dim']).lerp(colors['p-top'], plate.on)
      plate.side.color.copy(colors['p-dimside']).lerp(colors['p-side'], plate.on).lerp(colors.acc, plate.lit)
      plate.side.emissive.copy(colors.acc).multiplyScalar(plate.lit * 0.28)
      plate.line.color.copy(colors['p-line'])
      plate.line.opacity = 0.18 + 0.62 * plate.on
    }
  }
  function placePlate(plate) {
    const x = plate.slide * G.slide * DIAGONAL
    plate.mesh.position.x = x
    plate.mesh.position.z = -x
  }

  let targetLoopOn = 1
  let visible = true
  let frameRequest = 0
  let lastFrameAt = 0
  let loopTime = 0
  let tilt = 0
  let pointerX = 0
  let slowFrames = 0
  let pixelRatio = Math.min(devicePixelRatio || 1, 2)
  let view
  let frameCount = 0
  let disposed = false
  let shaderFailed = false

  /* Light the layers of a project, or all of them softly when there is none. */
  function set(project, now) {
    for (const plate of plates) {
      const on = project ? !!project[plate.layer] : true
      plate.targetOn = on ? 1 : 0
      plate.targetSlide = project && on ? 1 : 0
      plate.targetLit = plate.targetSlide
    }
    targetLoopOn = !project || project.ai ? 1 : 0
    if (now || options.reduce.matches) {
      for (const plate of plates) {
        plate.slide = plate.targetSlide
        plate.on = plate.targetOn
        plate.lit = plate.targetLit
        placePlate(plate)
      }
      loopUniforms.on.value = targetLoopOn
      paintPlates()
      renderer.shadowMap.needsUpdate = true
    }
    requestFrame()
  }
  /* The camera turns a little with the pointer. */
  function aimCamera() {
    const angle = tilt * 0.07
    const position = new Vector3(
      viewDirection.x * Math.cos(angle) - viewDirection.z * Math.sin(angle),
      viewDirection.y,
      viewDirection.x * Math.sin(angle) + viewDirection.z * Math.cos(angle),
    )
    camera.position.copy(position).multiplyScalar(20)
    camera.up.set(0, 1, 0)
    camera.lookAt(0, 0, 0)
  }
  function resize(nextView) {
    if (disposed) return
    view = nextView
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(nextView.w, nextView.h, false)
    camera.left = nextView.x0
    camera.right = nextView.x0 + nextView.w / nextView.s
    camera.top = -nextView.y0
    camera.bottom = -(nextView.y0 + nextView.h / nextView.s)
    camera.updateProjectionMatrix()
    requestFrame()
  }
  renderer.debug.onShaderError = () => {
    shaderFailed = true
  }
  function requestFrame() {
    if (!disposed && !frameRequest && visible && view) frameRequest = requestAnimationFrame(tick)
  }
  /* Any failed frame stops the scene for good, and the SVG comes back. */
  function fail() {
    dispose()
    options.lost()
  }
  function tick(now) {
    try {
      renderFrame(now)
    } catch {
      fail()
    }
  }
  /* One frame now, so the caller knows whether drawing works before the SVG is hidden. */
  function draw() {
    if (disposed || !view) return
    cancelAnimationFrame(frameRequest)
    tick(performance.now())
    lastFrameAt = 0
  }
  function renderFrame(now) {
    frameRequest = 0
    const delta = Math.min(0.1, lastFrameAt ? (now - lastFrameAt) / 1000 : 0.016)
    const gap = lastFrameAt ? now - lastFrameAt : 16
    lastFrameAt = now
    const ease = 1 - Math.exp(-delta * 13)
    let moving = false
    for (const plate of plates) {
      const distance =
        Math.abs(plate.targetSlide - plate.slide) + Math.abs(plate.targetOn - plate.on) + Math.abs(plate.targetLit - plate.lit)
      if (distance > 0.002) {
        plate.slide += (plate.targetSlide - plate.slide) * ease
        plate.on += (plate.targetOn - plate.on) * ease
        plate.lit += (plate.targetLit - plate.lit) * ease
        moving = true
      } else {
        plate.slide = plate.targetSlide
        plate.on = plate.targetOn
        plate.lit = plate.targetLit
      }
      placePlate(plate)
    }
    if (moving) renderer.shadowMap.needsUpdate = true
    paintPlates()
    loopUniforms.on.value += (targetLoopOn - loopUniforms.on.value) * ease
    tilt += (pointerX - tilt) * (1 - Math.exp(-delta * 5))
    aimCamera()
    const live =
      !options.reduce.matches &&
      (targetLoopOn > 0 || moving || Math.abs(targetLoopOn - loopUniforms.on.value) > 0.004 || Math.abs(pointerX - tilt) > 0.002)
    if (live) loopTime += delta * 0.42
    loopUniforms.t.value = options.reduce.matches ? 0.2 : loopTime
    renderer.render(scene, camera)
    if (shaderFailed) throw new Error('shader did not compile')
    if (!frameCount++) options.ready()
    /* drop resolution on a slow machine rather than stutter */
    if (gap > 30 && gap < 150) {
      if (++slowFrames > 24 && pixelRatio > 1) {
        pixelRatio = Math.max(1, pixelRatio - 0.5)
        slowFrames = 0
        resize(view)
      }
    } else if (slowFrames) slowFrames--
    if (live) requestFrame()
    else lastFrameAt = 0
  }

  const visibility = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting
    lastFrameAt = 0
    if (!visible && frameRequest) {
      cancelAnimationFrame(frameRequest)
      frameRequest = 0
    }
    requestFrame()
  })
  visibility.observe(options.canvas)
  const listeners = new AbortController()
  const { signal } = listeners
  document.addEventListener(
    'visibilitychange',
    () => {
      lastFrameAt = 0
      if (!document.hidden) requestFrame()
    },
    { signal },
  )
  if (matchMedia('(hover:hover)').matches) {
    addEventListener(
      'pointermove',
      (event) => {
        if (options.reduce.matches) return
        pointerX = (event.clientX / innerWidth) * 2 - 1
        requestFrame()
      },
      { passive: true, signal },
    )
  }
  options.reduce.addEventListener(
    'change',
    () => {
      if (options.reduce.matches) pointerX = tilt = 0
      lastFrameAt = 0
      requestFrame()
    },
    { signal },
  )
  options.canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      fail()
    },
    { signal },
  )
  /* The context itself is left alone: a canvas that lost one on purpose cannot get another. */
  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frameRequest)
    frameRequest = 0
    visibility.disconnect()
    listeners.abort()
    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose()
      for (const material of [].concat(object.material || [])) material.dispose()
    })
    sunLight.dispose()
    renderer.dispose()
  }
  theme()
  aimCamera()
  return {
    resize,
    draw,
    set,
    theme,
    compile: () => renderer.compile(scene, camera),
    dispose,
    stats: () => ({ frames: frameCount, dpr: pixelRatio, vis: visible }),
    lose: () => renderer.forceContextLoss(),
  }
}
