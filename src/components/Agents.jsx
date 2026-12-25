import { AGENTS } from '../data/profile'

export default function Agents() {
  return (
    <section className="agents" id="agents" data-p="millos" aria-labelledby="agents-h">
      <h2 id="agents-h">{AGENTS.heading}</h2>
      <dl>
        {AGENTS.items.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
