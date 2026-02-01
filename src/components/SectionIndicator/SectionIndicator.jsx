import React, { useEffect, useState } from 'react'
import '../../styles/SectionIndicator.css'

const SectionIndicator = () => {
  const [activeSection, setActiveSection] = useState('home')
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const sections = document.querySelectorAll('section[data-section]')
    const container = document.querySelector('.container')

    const observerOptions = {
      root: null,
      rootMargin: '-50% 0px -50% 0px',
      threshold: 0,
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          let sectionName = entry.target.dataset.section

          // If no data-section, try to infer from id, class, or element type
          if (!sectionName) {
            if (entry.target.id === 'skills-section') {
              sectionName = 'skills'
            } else if (entry.target.id === 'projects-section') {
              sectionName = 'projects'
            } else if (entry.target.classList.contains('container')) {
              sectionName = 'home'
            } else {
              sectionName = 'home'
            }
          }

          setActiveSection(sectionName)

          // Check if section has dark background
          // Home, Projects, and Contact are dark sections. Skills and Experience are light.
          const isDarkSection = ['home', 'projects', 'contact'].includes(sectionName) ||
            entry.target.classList.contains('dark-section') ||
            entry.target.classList.contains('projects-section') ||
            entry.target.classList.contains('contact-section')

          setIsDark(isDarkSection)
        }
      })
    }, observerOptions)

    // Observe all sections with data-section attribute
    sections.forEach((section) => observer.observe(section))

    // Observe container for home section
    if (container) {
      observer.observe(container)
    }

    return () => {
      sections.forEach((section) => observer.unobserve(section))
      if (container) observer.unobserve(container)
    }
  }, [])

  const sectionLabels = {
    home: 'HOME',
    skills: 'SKILLS',
    projects: 'PROJECTS',
    experience: 'EXPERIENCE',
    contact: 'CONTACT',
  }

  return (
    <div
      className={`section-indicator ${isDark ? 'dark' : ''} ${activeSection ? 'active' : ''}`}
      data-section={activeSection}
    >
      {sectionLabels[activeSection] || 'HOME'}
    </div>
  )
}

export default SectionIndicator
