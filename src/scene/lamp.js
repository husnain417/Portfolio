/* The lamp. In the hero it stands on his left and lights him or whatever you point at. For the work it swings round and throws pictures on the wall. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, LatheGeometry, Mesh, PointLight, ShaderMaterial, SphereGeometry, SpotLight, Vector2 } from 'three'
import { BEAM_FRAGMENT, BEAM_VERTEX, UP, add, clamp, glow, group, mix, paint, tube, v } from './things.js'

const LIMITS = { x: [0.95, 1.6], y: [1.2, 2.3] }
const ARM = 1
const FACE = v(0, 0.95, -0.7)

export function makeLamp(scene) {
  const home = v(1.2, 1.86, 0.3) // where the visitor left the head
  const head = home.clone()
  const facing = v(0, -1, 0)
  const metal = paint('#d9522a', 0.4, 0.05, { side: DoubleSide, emissive: '#d9522a', emissiveIntensity: 0.14 })
  const steel = paint('#aab2b7', 0.35, 0.3)
  const base = group(scene)
  add(base, tube(0.25, 0.27, 0.05, 48), metal, 0, 0.025)
  add(base, tube(0.045, 0.055, 0.1), steel, 0, 0.09)
  const arms = [0, 1].map(() => {
    const arm = group(scene)
    for (const z of [-0.028, 0.028]) add(arm, tube(0.012, 0.012, 1, 10), steel, 0, 0.5, z)
    return arm
  })
  const joint = add(scene, new SphereGeometry(0.05, 20, 14), metal)
  const shade = group(scene)
  const profile = [[0.05, -0.2], [0.075, -0.2], [0.085, -0.12], [0.15, -0.06], [0.235, 0.12], [0.25, 0.16]].map(([x, y]) => new Vector2(x, y))
  const cone = add(shade, new LatheGeometry(profile, 48), metal, 0, 0, 0, false)
  const inside = add(shade, new LatheGeometry(profile.slice(2).map((p) => new Vector2(p.x - 0.006, p.y)), 48), glow('#fff', { side: DoubleSide }), 0, 0, 0, false)
  const bulb = add(shade, new SphereGeometry(0.085, 24, 16), glow('#fff'), 0, 0.05, 0, false)

  const strength = { value: 0 }
  const beam = add(shade, new CylinderGeometry(0.24, 1.15, 1.9, 48, 1, true).rotateX(Math.PI).translate(0, 1.08, 0),
    new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { a: strength }, vertexShader: BEAM_VERTEX, fragmentShader: BEAM_FRAGMENT }), 0, 0, 0, false)

  /* The throw: four sides from the lamp to the corners of the picture. */
  const throwAt = { value: 0 }
  const sides = new BufferGeometry()
  sides.setAttribute('position', new BufferAttribute(new Float32Array(36), 3))
  sides.setAttribute('far', new BufferAttribute(new Float32Array(Array(4).fill([0, 1, 1]).flat()), 1))
  const throwMesh = new Mesh(sides, new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { a: throwAt },
    vertexShader: 'attribute float far;varying float f;void main(){f=far;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float f;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.8,.56)*a*(pow(1.-f,2.)*.5+.045*(1.-f)),1.);}',
  }))
  throwMesh.frustumCulled = false
  throwMesh.renderOrder = 0.5 // before the picture, so it never washes the picture out
  scene.add(throwMesh)

  const spot = new SpotLight('#ffc27d', 0, 14, 0.98, 0.85, 1.5)
  spot.castShadow = true
  spot.shadow.mapSize.set(1024, 1024)
  spot.shadow.camera.near = 0.25
  spot.shadow.camera.far = 9
  spot.shadow.bias = -0.0006
  spot.shadow.normalBias = 0.02
  spot.shadow.radius = 14
  spot.shadow.autoUpdate = false
  // Keeps his face lit when the beam is somewhere else.
  const fill = new SpotLight('#ffc27d', 0, 14, 0.62, 1, 1.6)
  fill.target.position.copy(FACE)
  const halo = new PointLight('#ffb36b', 0, 4, 2)
  scene.add(spot, spot.target, fill, fill.target, halo)

  const stretch = (arm, from, to) => {
    const along = to.clone().sub(from)
    arm.position.copy(from)
    arm.scale.set(1, along.length(), 1)
    arm.quaternion.setFromUnitVectors(UP, along.normalize())
  }
  let phone = false
  /* aim: the point it lights. swing: 0 beside him, 1 thrown at the wall. corners: of the picture. */
  function place(aim, swing, corners) {
    home.x = clamp(home.x, LIMITS.x)
    home.y = clamp(home.y, LIMITS.y)
    base.position.set(mix(phone ? 1.42 : 1.72, 1.3, swing), 0, mix(-0.42, -0.36, swing))
    head.copy(home).lerp(v(1.72, 1.24, 0.3), swing)
    facing.copy(aim).sub(head).normalize()
    const foot = base.position.clone().add(v(0, 0.12, 0))
    const neck = head.clone().addScaledVector(facing, -0.18)
    const span = neck.clone().sub(foot)
    const length = Math.min(span.length(), ARM * 2 - 0.01)
    const along = span.normalize()
    const out = v(mix(1, -0.75, swing), 0.3, -0.5).normalize()
    const side = out.addScaledVector(along, -out.dot(along)).normalize()
    const elbow = foot.clone().addScaledVector(along, length / 2).addScaledVector(side, Math.sqrt(Math.max(ARM * ARM - (length / 2) ** 2, 0)) * mix(1, 0.55, swing))
    stretch(arms[0], foot, elbow)
    stretch(arms[1], elbow, neck)
    joint.position.copy(elbow)
    shade.position.copy(head)
    shade.quaternion.setFromUnitVectors(UP, facing)
    spot.position.copy(head).addScaledVector(facing, 0.02)
    spot.target.position.copy(aim)
    fill.position.copy(head).lerp(v(2.6, 2.5, 2.6), swing) // later: light coming back off the picture
    halo.position.copy(head).addScaledVector(facing, 0.25)
    const p = sides.attributes.position
    const from = head.clone().addScaledVector(facing, 0.12)
    for (let i = 0; i < 4; i++) [from, corners[i], corners[(i + 1) % 4]].forEach((c, j) => p.setXYZ(i * 3 + j, c.x, c.y, c.z))
    p.needsUpdate = true
  }
  const dark = { inside: new Color('#3a2018'), bulb: new Color('#77706a') }
  const lit = { inside: new Color('#ffd9a0'), bulb: new Color('#fff3dc') }
  function light(power, day, swing, open, circle) {
    spot.intensity = power * mix(12, 20, day) * mix(1, 0.16, swing)
    fill.intensity = power * mix(7, 9, day) * mix(1, 7, circle)
    halo.intensity = power * mix(0.9, 1, day)
    strength.value = power * mix(0.24, 0.09, day) * (1 - open)
    throwAt.value = power * open * mix(1, 0.5, day)
    beam.visible = strength.value > 0.002
    throwMesh.visible = throwAt.value > 0.002
    inside.material.color.copy(dark.inside).lerp(lit.inside, power)
    bulb.material.color.copy(dark.bulb).lerp(lit.bulb, power)
  }
  return { sides, home, head, facing, shadow: spot.shadow, place, light, fit: (isPhone) => (phone = isPhone), parts: [cone, bulb, joint, base, ...arms] }
}
