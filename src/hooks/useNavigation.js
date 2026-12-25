import { useEffect } from 'react'
import { wait } from '../lib/travel'

/*
 * Owns the hash routes: which case study is open, the title, focus, scroll, the current nav link
 * and the picture transition. It only touches classes and attributes React never writes.
 * Home hears about it through two events: home:relayout and home:shown.
 */
const jump = (y) => scrollTo({ top: y, left: 0, behavior: 'instant' })
const tell = (name, detail) => dispatchEvent(new CustomEvent(name, { detail }))
const caseFor = (hash) => {
  const el = hash && document.getElementById(hash)
  return el && el.classList.contains('case') ? el : null
}

export default function useNavigation() {
  useEffect(() => {
    const root = document.documentElement
    const reduce = matchMedia('(prefers-reduced-motion:reduce)')
    const links = [...document.querySelectorAll('.top nav a')]
    const title = document.title
    const home = { hash: '', y: 0 }
    let open = null
    let shown = ''
    let moving = null
    let frame = 0
    let timer
    let written = -1000
    // Set once the visitor acts (or on cleanup), so a late correction never fights them.
    let touched = false
    const touch = () => (touched = true)
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

    // Each history entry remembers where home was (for Back, Forward and reload) and has a key,
    // so that the position held in memory is only used for the entry it was read from.
    const write = (data) => {
      // Safari throws after 100 calls in 30 seconds.
      try {
        history.replaceState({ ...history.state, ...data }, '')
        written = performance.now()
      } catch {}
    }
    const save = () => {
      clearTimeout(timer)
      if (open || caseFor(location.hash.slice(1)) || history.state?.y === scrollY) return
      write({ y: scrollY })
    }
    // Once scrolling settles, and never more than twice a second.
    const saveSoon = () => {
      clearTimeout(timer)
      timer = setTimeout(save, Math.max(150, written + 500 - performance.now()))
    }

    const spy = () => {
      let on = ''
      if (open) on = 'work'
      else {
        for (const id of ['work', 'experience', 'about', 'contact']) {
          if (document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.4) on = id
        }
        if (innerHeight + scrollY >= root.scrollHeight - 4 && scrollY > 200) on = 'contact'
      }
      links.forEach((a) => (a.hash === '#' + on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    }

    const close = () => {
      open.classList.remove('on')
      document.body.classList.remove('casemode')
      document.title = title
      open = null
    }

    const route = (first) => {
      const hash = location.hash.slice(1)
      const page = caseFor(hash)
      shown = hash
      if (page) {
        open?.classList.remove('on')
        page.classList.add('on')
        document.body.classList.add('casemode')
        open = page
        const heading = page.querySelector('h1')
        document.title = `${heading.textContent}, Ghulam Husnain`
        jump(0)
        heading.focus({ preventScroll: true })
      } else {
        const was = open
        const restored = was && hash === home.hash && home.y > 0
        if (was) {
          close()
          tell('home:relayout')
        }
        const target = hash ? document.getElementById(hash) : null
        const { y: saved, k: key } = history.state || {}
        // Back on the entry that was left: memory is newer than its saved position.
        // A new entry has neither, and goes back to where the same section was left.
        const left = was && hash === home.hash && (key ? key === home.key : saved == null)
        if (left) jump(home.y)
        else if (saved != null) jump(saved)
        else if (!hash || hash === 'home') {
          if (!first) jump(0)
        } else if (target && (was || first)) {
          // Lands below the header: scrollIntoView respects scroll-padding-top.
          const land = () => target.scrollIntoView({ behavior: 'instant' })
          land()
          // Fonts that arrive after a fresh load shift the section under the header.
          if (first) document.fonts?.ready.then(() => requestAnimationFrame(() => !touched && shown === hash && land()))
        }
        const refocus = was && (restored || hash.startsWith('work-'))
        if (refocus) {
          // The case just left, unless a jump of several entries ended at another card.
          const link = (card) => card?.querySelector('h3 a')
          const left = link(document.querySelector(`#home .proj[data-p="${was.dataset.p}"]`))
          const { top } = left.getBoundingClientRect()
          const next = top >= 0 && top < innerHeight ? left : link(target?.closest('.proj')) || left
          next.focus({ preventScroll: true })
        }
        // Written at once: the entry can be left before any scroll is saved.
        if (!key) write({ k: Math.random().toString(36).slice(2), y: scrollY })
        Object.assign(home, { hash, y: scrollY, key: history.state?.k })
        tell('home:shown', { keepHover: refocus })
        saveSoon()
      }
      spy()
    }

    /* The picture you clicked grows into the case study, and shrinks back on return. */
    const picture = (p, inCase) => {
      const el = document.querySelector(inCase ? `.case[data-p="${p}"] :is(.big img,.big .app)` : `#home .proj[data-p="${p}"] .shot`)
      if (!el) return null
      const r = el.getBoundingClientRect()
      return r.bottom > 70 && r.top < innerHeight && r.height ? el : null
    }

    const go = () => {
      const to = caseFor(location.hash.slice(1))
      const from = open
      // A smooth scroll still running would carry on inside the case study.
      if (to) jump(scrollY)
      if (!document.startViewTransition || reduce.matches || (!to && !from) || (to && from)) return route(false)
      const p = (to || from).dataset.p
      const a = picture(p, !!from)
      let b
      moving?.skipTransition()
      if (a) a.style.viewTransitionName = 'shot'
      root.classList.add('vt')
      const transition = (moving = document.startViewTransition(() => {
        if (a) a.style.viewTransitionName = ''
        route(false)
        b = a && picture(p, !!to)
        if (!b) return
        b.style.viewTransitionName = 'shot'
        // A lazy picture is not requested while the transition holds rendering back, so ask for it now.
        if (b.decode) {
          b.loading = 'eager'
          return Promise.race([b.decode().catch(() => {}), wait(300)])
        }
      }))
      const end = () => {
        if (a) a.style.viewTransitionName = ''
        if (b) b.style.viewTransitionName = ''
        if (moving === transition) {
          moving = null
          root.classList.remove('vt')
        }
      }
      transition.ready.catch(() => {})
      transition.finished.then(end, end)
    }

    const onPop = (e) => {
      // A pending save belongs to the entry just left.
      clearTimeout(timer)
      // Still the position of the entry just left.
      if (!open) home.y = scrollY
      // Entries with the same hash fire no hashchange.
      if (!open && location.hash.slice(1) === shown && e.state?.y != null) jump(e.state.y)
    }
    const onClick = (e) => {
      // While the picture moves, every click reads as one on <html>: end the move, then
      // give the click to what is under the pointer.
      if (moving && e.target === root && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) {
        const { clientX, clientY } = e
        const under = () => document.elementFromPoint(clientX, clientY)?.closest('a,button,input,select,label')?.click()
        moving.skipTransition()
        moving.finished.then(under, under)
      }
      if (e.target.closest?.('a[href^="#"]')) save()
    }
    const onScroll = () => {
      saveSoon()
      frame ||= requestAnimationFrame(() => {
        frame = 0
        const hash = location.hash.slice(1)
        // The address can name a case study before it has opened.
        if (!open && !caseFor(hash)) Object.assign(home, { hash, y: scrollY, key: history.state?.k })
        spy()
      })
    }

    inputs.forEach((type) => addEventListener(type, touch, { passive: true }))
    route(true)
    // The head script's stand-in for a deep-linked case study is no longer needed.
    document.getElementById('deep')?.remove()
    addEventListener('hashchange', go)
    addEventListener('popstate', onPop)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('pagehide', save)
    document.addEventListener('click', onClick, true)
    return () => {
      touch()
      inputs.forEach((type) => removeEventListener(type, touch))
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      removeEventListener('hashchange', go)
      removeEventListener('popstate', onPop)
      removeEventListener('pagehide', save)
      removeEventListener('scroll', onScroll)
      document.removeEventListener('click', onClick, true)
      moving?.skipTransition()
      root.classList.remove('vt')
      if (open) close()
      links.forEach((a) => a.removeAttribute('aria-current'))
    }
  }, [])
}
