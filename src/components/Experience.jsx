import { EXPERIENCE } from '../data/profile'

export default function Experience() {
  const { heading, jobs, education } = EXPERIENCE
  return (
    <section className="wrap sec" id="experience" aria-labelledby="exp-h">
      <h2 id="exp-h">{heading}</h2>
      <ol className="time">
        {jobs.map((job) => (
          <li key={job.title}>
            <p className="when">{job.when}</p>
            <div>
              <h3>{job.title}</h3>
              <p>{job.text}</p>
            </div>
          </li>
        ))}
        <li className="edu">
          <p className="when">{education.when}</p>
          <div>
            <h3>{education.title}</h3>
          </div>
        </li>
      </ol>
    </section>
  )
}
