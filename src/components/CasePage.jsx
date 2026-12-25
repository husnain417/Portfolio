import { BACK, NEXT_LABEL } from '../data/cases'
import { P } from '../data/layers'
import { small } from '../lib/stackSvg'
import Diagram from './Diagram'
import PhoneScreens from './PhoneScreens'
import SyncDemo from './SyncDemo'

function Section({ section }) {
  const { type, heading } = section
  if (type === 'diagram')
    return (
      <section className="wide">
        <h2>{heading}</h2>
        <Diagram label={section.label} nodes={section.nodes} side={section.side} loop={section.loop} />
        <p className="key">{section.key}</p>
      </section>
    )
  if (type === 'sync')
    return (
      <section className="try">
        <h2>{heading}</h2>
        <div>
          <p>{section.text}</p>
        </div>
        <SyncDemo />
      </section>
    )
  return (
    <section>
      <h2>{heading}</h2>
      <div>{section.body}</div>
    </section>
  )
}

/* A main of its own: home is hidden while a case is open.
   Its class never changes here: useNavigation adds `on`, and React leaves it alone. */
export default function CasePage({ page: { id, title, lede, facts, figure, sections, next } }) {
  return (
    <main className="case wrap" id={id} data-p={id} aria-labelledby={`c-${id}`}>
      <a className="back" href={`#work-${id}`}>
        {BACK}
      </a>
      <div className="top-row">
        <div>
          <h1 id={`c-${id}`} tabIndex={-1}>
            {title}
          </h1>
          <p className="lede">{lede}</p>
        </div>
        <div className="uses" dangerouslySetInnerHTML={{ __html: small(P[id], 104) }} />
      </div>
      <dl className="facts">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <figure className="big">
        {figure.app ? (
          <PhoneScreens role="img" aria-label={figure.alt} />
        ) : (
          <img
            srcSet={figure.srcSet}
            sizes={figure.sizes}
            src={figure.src}
            width={figure.width}
            height={figure.height}
            style={figure.style}
            alt={figure.alt}
            loading="lazy"
          />
        )}
        <figcaption>{figure.caption}</figcaption>
      </figure>
      {sections.map((section) => (
        <Section key={section.heading} section={section} />
      ))}
      <nav className="next" aria-label={NEXT_LABEL}>
        <a href={`#${next.id}`}>{next.label}</a>
      </nav>
    </main>
  )
}
