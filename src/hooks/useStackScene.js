import { useEffect, useRef } from 'react'
import { G, LAYERS } from '../data/layers'
import { wait } from '../lib/travel'

function canDraw() {
  if (/[?&#]nogl/.test(location.href) || window.NOGL) return false
  try {
    const probe = document.createElement('canvas')
    return !!(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

/* Loads the 3D scene after the page has, onto the canvas. The SVG stays if anything fails. */
export default function useStackScene(canvas, view, p) {
  const scene = useRef(null)
  const latest = useRef({})
  latest.current = { view, p }

  useEffect(() => {
    let gone = false
    let timer
    let made = null
    const root = document.documentElement
    const reduce = matchMedia('(prefers-reduced-motion:reduce)')
    const theme = () => scene.current?.theme()
    const themes = new MutationObserver(theme)
    themes.observe(root, { attributes: true, attributeFilter: ['data-theme'] })

    const start = async () => {
      if (!canDraw()) return
      try {
        const { makeStack } = await import('../lib/scene.js')
        // The start is split in three tasks, so a slow phone can answer taps in between.
        await wait(0)
        if (gone) return
        made = makeStack({
          canvas: canvas.current,
          G,
          LAYERS,
          css: (name) => getComputedStyle(root).getPropertyValue(name).trim(),
          reduce,
          ready: () => root.classList.add('gl'),
          lost: () => {
            root.classList.remove('gl')
            scene.current = null
          },
        })
        scene.current = made
        made.compile()
        await wait(0)
        if (gone || scene.current !== made) return
        if (location.href.includes('stats')) window.__stack = made
        if (latest.current.view) made.resize(latest.current.view)
        made.set(latest.current.p, true)
        made.draw()
      } catch {
        made?.dispose()
        scene.current = null
        root.classList.remove('gl')
      }
    }
    const later = () => {
      timer = setTimeout(start, 60)
    }
    if (document.readyState === 'complete') later()
    else addEventListener('load', later)

    return () => {
      gone = true
      clearTimeout(timer)
      removeEventListener('load', later)
      themes.disconnect()
      made?.dispose()
      if (window.__stack === made) delete window.__stack
      scene.current = null
      root.classList.remove('gl')
    }
  }, [canvas])

  return scene
}
