import { ABOUT } from '../data/profile'

export default function About() {
  return (
    <section className="wrap sec" id="about" aria-labelledby="about-h">
      <h2 id="about-h">{ABOUT.heading}</h2>
      <div className="about">
        <p className="say">{ABOUT.say}</p>
        <dl className="tools">
          {ABOUT.tools.map(([area, tools]) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
