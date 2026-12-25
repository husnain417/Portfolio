import { BRAND, NAV } from '../data/profile'
import ThemeButton from './ThemeButton'

// The same hash twice does not fire hashchange, so scroll up by hand.
function toTop() {
  if (!document.body.classList.contains('casemode')) scrollTo({ top: 0 })
}

export default function Header() {
  return (
    <header className="top">
      <div className="wrap top-in">
        <a className="brand" href="#home" onClick={toTop}>
          {BRAND}
        </a>
        <nav aria-label="Main">
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <ThemeButton />
      </div>
    </header>
  )
}
