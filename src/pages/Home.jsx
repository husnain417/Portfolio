import React from 'react'
import Header from '../components/Header'
import Hero from '../components/Hero'
import ScrollIndicator from '../components/ScrollIndicator'
import HomeLink from '../components/HomeLink'
import SpinningHexagons from '../components/SpinningHexagons'
import GeometricBackground from '../components/GeometricBackground'
import SkillsSection from '../components/SkillsSection'
import ProjectsSection from '../components/ProjectsSection'
import ExperienceSection from '../components/ExperienceSection'
import ContactSection from '../components/ContactSection'
import SectionIndicator from '../components/SectionIndicator'
import '../styles/Hero.css'

const Home = () => {
  return (
    <>
      <SpinningHexagons />
      <GeometricBackground />
      <SectionIndicator />
      <div className="container" data-section="home">
        <Header />
        <Hero />
        <ScrollIndicator />
      </div>
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <ContactSection />
    </>
  )
}

export default Home
