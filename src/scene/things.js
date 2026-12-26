/* The things in the room: laptop, mug, notebook, figure. Taken from the desk hero. */
import {
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  ObjectSpaceNormalMap,
  PlaneGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const UP = new Vector3(0, 1, 0)
const FIGURE = 2.15 // width of the figure's picture in the scene
const RELIEF = (318 / 1024) * FIGURE // its depth where the depth picture is white
const EYES = [
  { x: 471 / 1254, y: 691 / 1254, tilt: 0.113 },
  { x: 791 / 1254, y: 669 / 1254, tilt: 0.052 },
]

const v = (x, y, z) => new Vector3(x, y, z)
const clamp = (n, [low, high]) => Math.min(high, Math.max(low, n))
const mix = (a, b, t) => a + (b - a) * t
const box = (w, h, d, radius = 0.02) => new RoundedBoxGeometry(w, h, d, 3, radius)
const tube = (top, bottom, height, sides = 40) => new CylinderGeometry(top, bottom, height, sides)
const paint = (color, roughness = 0.8, metalness = 0, more) => new MeshStandardMaterial({ color, roughness, metalness, ...more })
const glow = (color, more) => new MeshBasicMaterial({ color, ...more })

function add(parent, geometry, material, x = 0, y = 0, z = 0, shadow = true) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = shadow
  parent.add(mesh)
  return mesh
}
function group(parent, x = 0, y = 0, z = 0, turn = 0) {
  const g = new Group()
  g.position.set(x, y, z)
  g.rotation.y = turn
  parent.add(g)
  return g
}

function woodTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const g = canvas.getContext('2d')
  g.fillStyle = '#7a5238'
  g.fillRect(0, 0, 1024, 512)
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 420; i++) {
    const y = random() * 512
    g.strokeStyle = `rgba(${random() > 0.5 ? '45,24,14' : '170,122,86'},${0.05 + random() * 0.13})`
    g.lineWidth = 0.6 + random() * 2
    g.beginPath()
    g.moveTo(0, y)
    g.bezierCurveTo(300, y + random() * 14 - 7, 700, y + random() * 14 - 7, 1024, y + random() * 8 - 4)
    g.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/* Its screen faces the figure, so we see the back of the lid. */
function addLaptop(scene) {
  const laptop = group(scene, -1.12, 0, 0.1, Math.PI - 0.56)
  laptop.scale.setScalar(0.86)
  const metal = paint('#8f989e', 0.45, 0.2)
  add(laptop, box(1.18, 0.035, 0.78, 0.015), metal, 0, 0.02)
  const lid = group(laptop, 0, 0.035, -0.38)
  lid.rotation.x = -0.26
  add(lid, box(1.18, 0.78, 0.025, 0.012), metal, 0, 0.39)
  const screen = add(lid, new PlaneGeometry(1.1, 0.7), glow('#9cc4ff'), 0, 0.39, 0.0135, false)
  return screen
}

function addDeskThings(scene) {
  const mug = group(scene, 0.72, 0, 0.62, -0.5)
  const clay = paint('#c4502c', 0.45, 0, { side: DoubleSide })
  const profile = [
    [0, 0],
    [0.11, 0],
    [0.125, 0.02],
    [0.128, 0.25],
    [0.118, 0.25],
    [0.112, 0.03],
    [0, 0.03],
  ]
  add(mug, new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 40), clay)
  add(mug, new TorusGeometry(0.07, 0.018, 12, 28), clay, 0.14, 0.13)
  add(mug, new CircleGeometry(0.115, 32), paint('#1c0f09', 0.3), 0, 0.2).rotation.x = -Math.PI / 2

  const notebook = group(scene, -0.02, 0, 0.72, 0.22)
  add(notebook, box(0.62, 0.035, 0.44, 0.01), paint('#e8e2d6', 0.9), 0, 0.02)
  add(notebook, box(0.64, 0.012, 0.46, 0.005), paint('#24343c', 0.7), 0, 0.006)
  add(notebook, tube(0.012, 0.012, 0.42, 10), paint('#e0a23c', 0.5), 0.06, 0.052, 0.02).rotation.set(0, 0.5, Math.PI / 2, 'YXZ')
}

/* A relief shaped from the avatar picture. Its normals come from a picture too, so the light lands on every lock of hair. */
function makeFigure(scene, [color, normal, depth]) {
  const figure = group(scene, 0, 0.9, -1.25)
  color.colorSpace = SRGBColorSpace
  color.anisotropy = 8
  const size = depth.image.width
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d', { willReadFrequently: true })
  g.drawImage(depth.image, 0, 0)
  const { data } = g.getImageData(0, 0, size, size)
  const cell = (n) => clamp(Math.round(n * (size - 1)), [0, size - 1])
  const depthAt = (u, w) => (data[4 * (cell(1 - w) * size + cell(u))] / 255) * RELIEF

  const geometry = new PlaneGeometry(FIGURE, FIGURE, 180, 180)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) position.setZ(i, depthAt(uv.getX(i), uv.getY(i)))
  geometry.computeVertexNormals()
  const skin = paint('#b9a89c', 0.62, 0, {
    map: color,
    normalMap: normal,
    normalMapType: ObjectSpaceNormalMap,
    transparent: true,
    alphaTest: 0.03,
    shadowSide: DoubleSide,
  })
  add(figure, geometry, skin).receiveShadow = false

  const black = paint('#0c0a0a', 0.22)
  const eyeShape = new CapsuleGeometry(0.06, 0.112, 8, 20)
  const eyes = EYES.map(({ x, y, tilt }) => {
    const mesh = add(figure, eyeShape, black, 0, 0, 0, false)
    mesh.rotation.z = tilt
    return { mesh, x: (x - 0.5) * FIGURE, y: (0.5 - y) * FIGURE }
  })
  /* lookX and lookY run from -1 to 1; open is 1 for an open eye. */
  function look(lookX, lookY, open, turn = 0, tilt = 0) {
    figure.rotation.set(-lookY * 0.05, lookX * 0.13 + turn, tilt)
    for (const eye of eyes) {
      const x = eye.x + lookX * 0.05
      const y = eye.y + lookY * 0.04
      eye.mesh.position.set(x, y, depthAt(x / FIGURE + 0.5, y / FIGURE + 0.5) + 0.004)
      eye.mesh.scale.set(1, open, 0.45)
    }
  }
  return { look, skin, group: figure }
}

const BEAM_VERTEX =
  'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}'
const BEAM_FRAGMENT =
  'varying vec2 u;varying vec3 n,e;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.72,.42)*pow(abs(dot(normalize(n),normalize(e))),2.2)*pow(u.y,2.2)*a,1.);}'


export { UP, v, clamp, mix, box, tube, paint, glow, add, group, woodTexture, addLaptop, addDeskThings, makeFigure, BEAM_VERTEX, BEAM_FRAGMENT }
