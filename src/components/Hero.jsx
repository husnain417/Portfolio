import { HERO, RESUME } from '../data/profile'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <h1 id="hero-h">{HERO.title}</h1>
      <p className="lede">{HERO.lede}</p>
      <p className="now">{HERO.now}</p>
      <p className="btns">
        <a className="btn solid" href="#work">
          {HERO.cta}
        </a>{' '}
        <a className="btn" href={RESUME.href} target="_blank" rel="noopener">
          {RESUME.label}
        </a>
      </p>
    </section>
  )
}
