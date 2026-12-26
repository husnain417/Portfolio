import About from './About'
import Agents from './Agents'
import Contact from './Contact'
import Experience from './Experience'
import Help from './Help'
import Hero from './Hero'
import MoreProjects from './MoreProjects'
import StackRail from './StackRail'
import Work from './Work'

export default function Home() {
  return (
    <main id="home">
      <div className="wrap stage" id="stage">
        <Hero />
        <StackRail />
        <Work />
        <Agents />
        <MoreProjects />
      </div>
      <Experience />
      <About />
      <Help />
      <Contact />
    </main>
  )
}
