/* The pulse that travels a diagram's path: once when first seen, then from the replay button. */
import { ends, travel, wait } from './travel'

export default function runDiagram(dia, button) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const page = dia.closest('.case')
  const nodes = [...dia.querySelectorAll('.node')]
  const loop = dia.querySelector('.loop')
  const path = loop ? [...nodes, loop, nodes[0]] : nodes
  let run = null
  let timer

  const stop = () => {
    clearTimeout(timer)
    run?.abort()
    run = null
    path.forEach((node) => node.classList.remove('hit'))
    button.removeAttribute('aria-disabled')
  }

  const go = async () => {
    if (run || reduce.matches) return
    const mine = (run = new AbortController())
    button.setAttribute('aria-disabled', 'true')
    // The way back along the loop is only drawn on wide screens.
    const stops = loop && innerWidth <= 1000 ? path.slice(0, -1) : path
    for (const [k, node] of stops.entries()) {
      if (k) {
        const [from, to] = ends(stops[k - 1], node)
        await travel(dia, from, to, 320, mine.signal)
      }
      if (mine.signal.aborted) return
      node.classList.add('hit')
      setTimeout(() => node.classList.remove('hit'), 650)
      await wait(260)
      if (mine.signal.aborted) return
    }
    run = null
    button.removeAttribute('aria-disabled')
  }

  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries[entries.length - 1].isIntersecting) return
      seen.disconnect()
      timer = setTimeout(go, 250)
    },
    { threshold: innerWidth > 1000 ? 0.7 : 0.3 },
  )
  seen.observe(dia)
  // Closing the case study ends the run.
  const closed = new MutationObserver(() => !page.classList.contains('on') && stop())
  closed.observe(page, { attributes: true, attributeFilter: ['class'] })
  button.addEventListener('click', go)

  return () => {
    seen.disconnect()
    closed.disconnect()
    button.removeEventListener('click', go)
    stop()
  }
}
