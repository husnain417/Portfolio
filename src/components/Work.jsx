import { SELECTED, WORK_HEADING } from '../data/projects'
import ProjectCard from './ProjectCard'

export default function Work() {
  return (
    <section className="work" id="work" aria-labelledby="work-h">
      <h2 id="work-h">{WORK_HEADING}</h2>
      {SELECTED.map((project) => (
        <ProjectCard key={project.p} project={project} />
      ))}
    </section>
  )
}
