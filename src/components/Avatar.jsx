import { useEffect, useRef } from 'react'
import { ABOUT } from '../data/profile'

/* The picture has no eyes: they are drawn on top, so they can blink (CSS) and glance at the pointer. */
export default function Avatar() {
  const box = useRef(null)

  useEffect(() => {
    const el = box.current
    const still = matchMedia('(prefers-reduced-motion:reduce)')
    let frame = 0
    let seen = false
    let x = 0
    let y = 0
    const look = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const dx = x - (r.left + r.width / 2)
      const dy = y - (r.top + r.height * 0.54)
      const far = Math.max(Math.hypot(dx, dy), r.width / 2)
      el.style.setProperty('--x', still.matches ? 0 : (dx / far).toFixed(3))
      el.style.setProperty('--y', still.matches ? 0 : (dy / far).toFixed(3))
    }
    const move = (e) => {
      if (!seen || e.pointerType === 'touch') return
      x = e.clientX
      y = e.clientY
      frame ||= requestAnimationFrame(look)
    }
    // Only awake while on screen.
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      el.classList.toggle('awake', seen)
    })
    watch.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <div className="avatar" ref={box} role="img" aria-label={ABOUT.avatar}>
      <img src="/img/avatar.webp" width="640" height="640" alt="" loading="lazy" />
      <i />
      <i />
    </div>
  )
}
