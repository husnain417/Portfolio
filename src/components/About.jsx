import { ABOUT } from '../data/profile'
import Avatar from './Avatar'

export default function About() {
  return (
    <section className="wrap sec" id="about" aria-labelledby="about-h">
      <div>
        <h2 id="about-h">{ABOUT.heading}</h2>
        <Avatar />
      </div>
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
