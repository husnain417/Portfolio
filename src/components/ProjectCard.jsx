import { CASE_LINK, MINE_LABEL } from '../data/projects'
import MiniStack from './MiniStack'
import PhoneScreens from './PhoneScreens'

export default function ProjectCard({ project: { p, name, when, image, lazy, app, under, what, mine, link } }) {
  return (
    <article className="proj" id={`work-${p}`} data-p={p}>
      <header>
        <h3>
          <a href={`#${p}`}>{name}</a>
        </h3>
        <span>{when}</span>
      </header>
      <a className="shot" href={`#${p}`} tabIndex={-1} aria-hidden="true">
        {app ? <PhoneScreens as="span" /> : <img {...image} alt="" loading={lazy ? 'lazy' : undefined} />}
      </a>
      {under && <p className="under">{under}</p>}
      <div className="body">
        <p className="what">{what}</p>
        <p className="mine">
          <b>{MINE_LABEL}</b> {mine}
        </p>
        <MiniStack p={p} />
        <p className="links">
          <a href={`#${p}`}>{CASE_LINK}</a>{' '}
          <a href={link.href} target="_blank" rel="noopener">
            {link.label}
          </a>
        </p>
      </div>
    </article>
  )
}
