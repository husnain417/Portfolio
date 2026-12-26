import { HELP } from '../data/profile'

export default function Help() {
  return (
    <section className="wrap sec help" id="help" aria-labelledby="help-h">
      <h2 id="help-h">{HELP.heading}</h2>
      <dl>
        {HELP.items.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
