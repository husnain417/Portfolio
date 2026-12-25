import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

/* Which project the stack shows: the one hovered or focused wins, then the one being read. */
export default function useProjectHighlight() {
  const [id, show] = useState(null)
  // Picks the caption's verb. The server cannot know the width.
  const [wide, setWide] = useState(true)

  useEffect(() => {
    const items = [...document.querySelectorAll('#stage [data-p]')]
    let hover = null
    let frame = 0
    let timer
    const pick = () => {
      if (innerWidth <= 1000) return
      if (hover) return show(hover)
      const mid = innerHeight * 0.55
      let best = null
      if (scrollY > innerHeight * 0.28)
        items.forEach((item) => {
          const r = item.getBoundingClientRect()
          if (r.top < mid && r.bottom > 90) best = item.dataset.p
        })
      show(best)
    }
    const listeners = new AbortController()
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: listeners.signal, passive: true })
    const enter = (id) => {
      hover = id
      pick()
    }
    items.forEach((item) => {
      on(item, 'pointerenter', (e) => e.pointerType !== 'touch' && enter(item.dataset.p))
      on(item, 'pointerleave', () => enter(null))
      on(item, 'focusin', (e) => e.target.matches(':focus-visible') && enter(item.dataset.p))
      on(item, 'focusout', () => enter(null))
    })
    on(window, 'scroll', () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        pick()
      })
    })
    // Back on home, or moving between its sections. Drawn at once, for the picture transition.
    let mounted = false
    on(window, 'home:shown', (e) => {
      if (!e.detail.keepHover) hover = null
      if (mounted) flushSync(pick)
      else pick()
    })
    queueMicrotask(() => (mounted = true))
    const fit = () => {
      setWide(innerWidth > 1000)
      pick()
    }
    on(window, 'resize', () => {
      clearTimeout(timer)
      timer = setTimeout(fit, 80)
    })
    fit()
    return () => {
      listeners.abort()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [])

  return { id, wide, show }
}
