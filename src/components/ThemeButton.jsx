import { useEffect, useState } from 'react'

// The site is light unless the visitor picks dark, which sits on <html data-theme>.
const isDark = () => document.documentElement.dataset.theme === 'dark'

export default function ThemeButton() {
  // The server cannot know the theme, so the real label arrives after mount.
  const [label, setLabel] = useState('Switch theme')

  useEffect(() => {
    const name = () => setLabel(isDark() ? 'Switch to light theme' : 'Switch to dark theme')
    const observer = new MutationObserver(name)
    name()
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  function toggle() {
    const theme = isDark() ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    // The browser's own bars follow the chosen theme, not the system one.
    const background = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
    document.querySelector('meta[name="theme-color"]').content = background
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // storage can be blocked; the choice then lasts for this visit
    }
  }

  return (
    <button className="theme" type="button" id="theme" aria-label={label} onClick={toggle}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
    </button>
  )
}
