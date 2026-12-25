import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ALL, G, LAYERS, NAMES, P, VB, py } from '../data/layers'
import { STACK } from '../data/profile'
import { stackSVG } from '../lib/stackSvg'
import useProjectHighlight from '../hooks/useProjectHighlight'
import useStackScene from '../hooks/useStackScene'

const KEYS = ['ai', ...[...LAYERS].reverse()]
const PICKS = ['', 'millos', 'olli', 'wearism', 'toolvio']
const SPAN = G.dw * 2 + G.slide
/* The height layout() will give, written in CSS so nothing moves when it runs. */
const RESERVED = `min(calc((100cqw - clamp(130px, 34.5cqw, 172px)) * ${VB.h / SPAN}), var(--stack-max))`
/* The drawing before layout: looks the same as the measured one. */
const FIRST_SVG = { __html: stackSVG(null, SPAN + 0.1) }

/* Scale and size of the drawing for the width the panel has. */
function measure(stack) {
  const W = stack.clientWidth
  if (!W) return null
  const lab = Math.min(172, Math.max(130, W * 0.345))
  const maxH = innerWidth > 1000 ? Math.min(innerHeight, 928) - 68 - 120 : 560
  const s = Math.min((W - lab) / SPAN, maxH / VB.h)
  return { s, w: W, h: VB.h * s, x0: VB.x0, y0: VB.y0 }
}

function labelStyle(key, { s, w }) {
  const ai = key === 'ai'
  const x = ai ? (G.slot + 0.16 - VB.x0) * s : (G.dw * 0.98 + G.slide - VB.x0) * s
  const y = (py(ai ? G.top : LAYERS.indexOf(key) * G.gap) - VB.y0) * s
  return { left: ai ? x : Math.max(x, 0), top: y, width: w - x, marginTop: '-.65em' }
}

export default function StackRail() {
  const stack = useRef(null)
  const drawing = useRef(null)
  const canvas = useRef(null)
  const [view, setView] = useState(null)
  const { id, wide, show } = useProjectHighlight()
  const p = id ? P[id] : null
  const scene = useStackScene(canvas, view, p)

  useEffect(() => {
    let timer
    let live = true
    const layout = () => {
      const next = measure(stack.current)
      if (next) setView(next)
    }
    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(layout, 80)
    }
    layout()
    // The panel may have been resized while a case study hid it.
    const onShown = () => flushSync(layout)
    addEventListener('home:relayout', onShown)
    addEventListener('resize', onResize)
    document.fonts?.ready.then(() => live && layout())
    return () => {
      live = false
      clearTimeout(timer)
      removeEventListener('resize', onResize)
      removeEventListener('home:relayout', onShown)
    }
  }, [])

  useEffect(() => {
    if (!view) return
    drawing.current.innerHTML = stackSVG(p, view.w / view.s)
  }, [view, p])

  useEffect(() => {
    if (view) scene.current?.resize(view)
  }, [view, scene])

  useEffect(() => {
    scene.current?.set(p)
  }, [p, scene])

  return (
    <aside className="rail" id="rail" aria-label={STACK.label}>
      <div className="rail-in">
        <div className="stack" id="stack" ref={stack} style={{ height: view ? view.h : RESERVED }}>
          <div className="stack-svg" id="stack-svg" aria-hidden="true" ref={drawing} dangerouslySetInnerHTML={FIRST_SVG} />
          <canvas id="gl" aria-hidden="true" ref={canvas} />
          <ol className="labels" id="labels">
            {view &&
              KEYS.map((key) => {
                const tools = (p || ALL)[key]
                const lit = p ? tools : key === 'ai'
                const names = [key === 'ai' && 'ai', lit && 'lit', !tools && 'off'].filter(Boolean).join(' ')
                return (
                  <li key={key} data-k={key} className={names || undefined} style={labelStyle(key, view)}>
                    <b>{NAMES[key]}</b>
                    <span>{tools || ''}</span>
                  </li>
                )
              })}
          </ol>
        </div>
        <p className="cap" id="cap">
          {p ? (
            <>
              <b>{p.n}</b>
              {' uses the lit layers.' + (p.ai ? ' The loop is running because it uses AI.' : ' No AI in this one, so the loop is still.')}
            </>
          ) : wide ? (
            STACK.caption
          ) : (
            STACK.caption.replace('Point at', 'Pick')
          )}
        </p>
        <div className="picks" id="picks" role="group" aria-label={STACK.picksLabel}>
          {PICKS.map((pick) => (
            <button key={pick} type="button" data-p={pick} aria-pressed={(pick || null) === id} onClick={() => show(pick || null)}>
              {pick ? P[pick].n : 'Everything'}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
