import React, { useEffect, useRef } from 'react'
import '../../styles/ProjectsSection.css'
import SpinningHexagons from '../SpinningHexagons'
import GeometricBackground from '../GeometricBackground'

const ProjectsSection = () => {
  const projectCardsRef = useRef([])
  const projectsGridRef = useRef(null)

  useEffect(() => {
    // Use IntersectionObserver as fallback (works without GSAP)
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1'
          entry.target.style.transform = 'translate3d(0, 0, 0)'
          setTimeout(() => {
            entry.target.style.willChange = 'auto'
          }, 600)
        }
      })
    }, observerOptions)

    // Try to use GSAP if available, otherwise use IntersectionObserver
    const initAnimations = async () => {
      setTimeout(() => {
        try {
          import('../../utils/gsap').then(({ fadeInOnScroll }) => {
            projectCardsRef.current.forEach((el) => {
              if (el) {
                fadeInOnScroll(el)
              }
            })
          })
        } catch (error) {
          console.warn('GSAP not available, using IntersectionObserver fallback')
          projectCardsRef.current.forEach((el) => {
            if (el) {
              el.style.opacity = '0'
              el.style.transform = 'translate3d(0, 30px, 0)'
              el.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
              el.style.willChange = 'opacity, transform'
              observer.observe(el)
            }
          })
        }
      }, 100)
    }

    initAnimations()

    return () => {
      projectCardsRef.current.forEach((el) => {
        if (el) observer.unobserve(el)
      })
    }
  }, [])

  const projects = [
    {
      title: 'Toolvio',
      dates: 'Mar 2024 - May 2024',
      description:
        'Backend system with runtime entity definition, automatic CRUD API generation, versioning, and offline synchronization for web and mobile.',
      tech: ['Node.js', 'Express', 'MongoDB', 'Redis', 'Docker', 'Docker Compose', 'React Native'],
      website: '',
      source: 'https://github.com/husnain417/Toolvio_Backend',
      image: '/assets/projects/toolvio.gif',
    },
    {
      title: 'Daad E-Commerce',
      dates: 'Aug 2023 - Oct 2023',
      description:
        'Secure Spring Boot backend with JWT, role-based access control, and transactional APIs for product and order management.',
      tech: ['Java', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'JPA/Hibernate', 'React'],
      website: 'https://www.daadfashion.com/',
      source: 'https://github.com/husnain417/Daad_backend',
      image: '/assets/projects/daad.png',
    },
    {
      title: 'Steth Medical Wear',
      dates: 'Oct 2023 - Dec 2023',
      description:
        'E-commerce backend with RBAC, order management, and student verification. Built admin dashboards with real-time analytics.',
      tech: ['Node.js', 'Express', 'MongoDB', 'JWT', 'React'],
      website: 'https://stethset.com/',
      source: 'https://github.com/husnain417/Steth_web_backend',
      image: '/assets/projects/steth.png',
    },
    {
      title: 'Pair Programming Agent',
      dates: 'Nov 2024 - Dec 2024',
      description:
        'AI code analysis tool with FastAPI backend providing real-time error detection and debugging suggestions for developers.',
      tech: ['Python', 'FastAPI', 'Google Gemini', 'REST APIs', 'React', 'VS Code Extension'],
      website: '',
      source: 'https://github.com/husnain417/Pair-Programming-Agent',
      image: '/assets/projects/ppa.png',
    },
    {
      title: 'Self-Correcting Human Parsing',
      dates: 'Jul 2023 - Sep 2023',
      description:
        'Computer vision system for human body part segmentation. Implemented state-of-the-art parsing models on LIP and ATR datasets.',
      tech: ['Python', 'PyTorch', 'OpenCV', 'Deep Learning', 'SCHP Model'],
      website: '',
      source: 'https://github.com/husnain417/Self-Correctionn-Human-Parsing',
      image: '/assets/projects/schp.png',
    },
    {
      title: 'CryptoPilot AI',
      dates: 'Jan 2024 - Feb 2024',
      description:
        'Trading assistant with backend API integrations for real-time coin data, trend tracking, and AI-powered recommendations.',
      tech: ['TypeScript', 'Node.js', 'REST APIs', 'React', 'CoinGecko API', 'Gemini API'],
      website: '',
      source: 'https://github.com/husnain417/cryptopilotai',
      image: 'https://images.unsplash.com/photo-1639762681057-408e52192e55?w=800&h=600&fit=crop',
    },
  ]

  return (
    <section id="projects-section" className="projects-section dark-section" data-section="projects">
      <SpinningHexagons />
      <GeometricBackground />
      <div className="projects-section-content">
        {/* Section Header */}
        <div className="projects-header">
          <span className="projects-badge">My Projects</span>
          <h2 className="projects-heading">Backend systems and full-stack applications</h2>
          <p className="projects-subheading">
            From scalable APIs and database architectures to AI integrations and
            e-commerce platforms—here are some projects that showcase my backend engineering skills.
          </p>
        </div>

        <div className="projects-grid" ref={projectsGridRef}>
          {projects.map((project, index) => (
            <div
              key={index}
              className="project-card"
              ref={(el) => (projectCardsRef.current[index] = el)}
            >
              {/* Preview Section */}
              <div className="project-preview">
                <img
                  src={project.image}
                  alt={project.title}
                  className="project-preview-image"
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x600/ffffff/1a1a1a?text=' + encodeURIComponent(project.title)
                  }}
                />

                {/* Action Buttons */}
                <div className="project-actions">
                  {project.website && (
                    <a
                      href={project.website}
                      className="action-btn"
                      aria-label="Visit website"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="2" y1="12" x2="22" y2="12"></line>
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                      </svg>
                      <span>Website</span>
                    </a>
                  )}
                  <a
                    href={project.source}
                    className="action-btn"
                    aria-label="View source code"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                    </svg>
                    <span>Source</span>
                  </a>
                </div>
              </div>

              {/* Content Section */}
              <div className="project-content">
                <h3 className="project-title">{project.title}</h3>
                <p className="project-date">{project.dates}</p>
                <p className="project-description">{project.description}</p>

                <div className="tech-tags">
                  {project.tech.map((tech, techIndex) => (
                    <span key={techIndex} className="tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ProjectsSection
