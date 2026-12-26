/* What is on and in front of the wall for the work: the thrown picture, and a row of books with his tools on their spines. */
import { CanvasTexture, Color, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, ShaderMaterial, Texture, TextureLoader } from 'three'
import { add, box, group, paint } from './things.js'

export const RATIO = 1.5
const SPREAD = 1.7 // the plane is larger than the picture, so light can spill round it

export function makePicture(scene) {
  const maps = [0, 1, 2, 3].map(() => new Texture())
  const cover = (map) => (map.image ? map.image.width / map.image.height / RATIO : 1)
  const u = {
    a: { value: maps[0] }, b: { value: maps[0] }, ca: { value: cover(maps[0]) }, cb: { value: cover(maps[0]) },
    mixed: { value: 0 }, on: { value: 0 }, open: { value: 0 }, blur: { value: 1 }, day: { value: 0 }, scale: { value: 1 },
  }
  const mesh = new Mesh(new PlaneGeometry(RATIO * SPREAD, SPREAD), new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec2 q; uniform sampler2D a,b; uniform float ca,cb,mixed,on,open,blur,day,scale;
      float box(vec2 p, vec2 s, float r){ vec2 d=abs(p)-s+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
      vec3 pick(sampler2D m, float c){
        vec2 t=vec2(q.x/${RATIO.toFixed(2)}, q.y);
        if(c>1.) t.x/=c; else t.y=(t.y-.5)*c+.5;
        t+=.5;
        float k=blur*6.; vec2 o=vec2(.012,.018)*blur;
        vec3 r;
        if(blur<.01) r=texture2D(m,t,-.6).rgb;
        else r=(texture2D(m,t+o,k).rgb+texture2D(m,t-o,k).rgb+texture2D(m,t+o*vec2(1.,-1.),k).rgb+texture2D(m,t+o*vec2(-1.,1.),k).rgb)*.25;
        return r;
      }
      void main(){
        float d=mix(length(q*vec2(.85,1.))-.4*scale, box(q,vec2(${(RATIO / 2).toFixed(3)},.5),.018), open);
        float soft=mix(.2,.0022,open);
        float m=1.-smoothstep(-soft,soft*.6,d);
        vec3 warm=vec3(1.,.70,.40);
        vec3 img=vec3(0.);
        // Only read the pictures where, and when, they show.
        if(m>0.) img=mixed<=0.?pick(a,ca):mixed>=1.?pick(b,cb):mix(pick(a,ca),pick(b,cb),mixed);
        img=mix(img, img*vec3(.80,.62,.44)+vec3(.08,.04,.01), clamp(blur*1.4,0.,1.));
        vec2 e=smoothstep(vec2(${((RATIO * SPREAD) / 2).toFixed(3)},${(SPREAD / 2).toFixed(3)}),vec2(.75,.5),abs(q));
        float spill=exp(-max(d,0.)*6.)*e.x*e.y*mix(.26,.16,day);
        gl_FragColor=vec4(mix(warm,img,m), mix(spill,1.,m)*on);
        #include <colorspace_fragment>
      }`,
  }))
  mesh.position.z = -2.27
  mesh.renderOrder = 1
  scene.add(mesh)
  return {
    mesh, u,
    /* The pictures come after the first frame, one at a time, so the hero is not kept waiting. */
    async load(urls, done) {
      for (const [i, url] of urls.entries()) {
        const map = await new TextureLoader().loadAsync(url)
        map.colorSpace = SRGBColorSpace
        map.anisotropy = 8
        maps[i] = map
        await done(map, i)
      }
    },
    show(from, to, t) {
      u.a.value = maps[from]
      u.ca.value = cover(maps[from])
      u.b.value = maps[to]
      u.cb.value = cover(maps[to])
      u.mixed.value = t
    },
  }
}

const BOOKS = [
  ['Agent harness', '#c4502c', '#fff3ea', 1.02, 0.25],
  ['Tool calling', '#e3dccd', '#2a2420', 0.92, 0.21],
  ['MCP', '#2f4f5e', '#eef4f6', 0.8, 0.2],
  ['LangGraph', '#37474f', '#eef4f6', 0.97, 0.22],
  ['Next.js', '#1f2428', '#ffffff', 0.86, 0.21],
  ['React Native', '#8a9aa0', '#14181b', 1.0, 0.2],
  ['Node.js', '#3f6b4c', '#eefaf0', 0.88, 0.22],
  ['Express', '#ddb06a', '#2a1c0c', 0.8, 0.19],
  ['Fastify', '#d8d2c4', '#2a2420', 0.9, 0.19],
  ['FastAPI', '#2f6f6b', '#eefaf8', 0.84, 0.21],
  ['PostgreSQL', '#34506f', '#eef4fb', 1.04, 0.24],
  ['MongoDB', '#54764f', '#f0faee', 0.94, 0.21],
  ['Redis', '#a33a24', '#fff0ea', 0.82, 0.2],
  ['Docker', '#5e87a0', '#0e1a22', 0.9, 0.21],
  ['PyTorch', '#d9722f', '#231005', 0.98, 0.21],
]
export const USES = [
  ['Agent harness', 'Tool calling'],
  ['Next.js', 'Node.js', 'PostgreSQL'],
  ['React Native', 'Fastify', 'FastAPI', 'PostgreSQL', 'MongoDB', 'Redis', 'PyTorch'],
  ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker'],
]

function spine(name, back, ink, height, width) {
  const c = document.createElement('canvas')
  c.height = 512
  c.width = Math.round((512 * width) / height)
  const g = c.getContext('2d')
  g.fillStyle = back
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = ink
  g.globalAlpha = 0.55
  g.fillRect(0, 26, c.width, 5)
  g.fillRect(0, 481, c.width, 5)
  g.globalAlpha = 1
  g.translate(c.width / 2, 256)
  g.rotate(-Math.PI / 2)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let size = c.width * 0.66
  g.font = `600 ${size}px 'Host Grotesk'`
  size *= Math.min(1, 420 / g.measureText(name).width)
  g.font = `600 ${size}px 'Host Grotesk'`
  g.fillText(name, 0, 2)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

export function makeBooks(scene) {
  const row = group(scene, 3, 0, 0.35)
  let x = 0
  const books = BOOKS.map(([name, back, ink, height, width]) => {
    const book = group(row, x + width / 2, 0)
    const cover = paint(back, 0.75)
    add(book, box(width, height, 0.62, 0.02), cover, 0, height / 2, -0.31)
    const face = add(book, new PlaneGeometry(width - 0.03, height - 0.03), new MeshStandardMaterial({ map: spine(name, back, ink, height, width), roughness: 0.7 }), 0, height / 2, 0.003, false)
    face.receiveShadow = true
    x += width + 0.012
    return { name, book, cover, face: face.material, base: new Color(back), out: 0 }
  })
  const end = paint('#aab2b7', 0.4, 0.3)
  add(row, box(0.03, 0.6, 0.5, 0.01), end, -0.03, 0.3, -0.3)
  add(row, box(0.03, 0.6, 0.5, 0.01), end, x + 0.02, 0.3, -0.3)

  return {
    row, width: x,
    /* Pulls out the books this project used. Returns true while any is still moving. */
    pull(active, by) {
      let moving = false
      for (const b of books) {
        const goal = active >= 0 && USES[active].includes(b.name) ? 1 : 0
        const next = Math.abs(goal - b.out) < 0.004 ? goal : b.out + (goal - b.out) * by
        if (next !== b.out) moving = true
        b.out = next
        b.book.position.set(b.book.position.x, b.out * 0.22, b.out * 0.16)
        const dim = active < 0 ? 0.9 : 0.6 + 1.5 * b.out
        // Books in use go brighter than their paint, as if the light picks them out.
        b.dim = b.dim === undefined ? dim : b.dim + (dim - b.dim) * by
        if (Math.abs(dim - b.dim) > 0.005) moving = true
        b.cover.color.copy(b.base).multiplyScalar(b.dim)
        b.face.color.setScalar(b.dim)
      }
      return moving
    },
  }
}
