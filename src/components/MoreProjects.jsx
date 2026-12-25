import { Fragment } from 'react'
import { MORE, MORE_HEADING } from '../data/projects'

export default function MoreProjects() {
  return (
    <section className="more" aria-labelledby="more-h">
      <h2 id="more-h">{MORE_HEADING}</h2>
      <ul>
        {MORE.map(({ p, name, text, when, links }) => (
          <li key={p} data-p={p}>
            <h3>{name}</h3>
            <p>{text}</p>
            <span className="ln">
              {when}
              {links.map((link) => (
                <Fragment key={link.href}>
                  {' '}
                  <a href={link.href} target="_blank" rel="noopener" aria-label={link.aria}>
                    {link.label}
                  </a>
                </Fragment>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
