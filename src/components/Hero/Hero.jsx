import React from 'react'
import '../../styles/Hero.css'
import { scrollToElement } from '../../utils/smoothScroll'

const Hero = () => {
  const [isScrolling, setIsScrolling] = React.useState(false);

  const handleScrollToSection = (sectionId) => {
    if (isScrolling) return; // Prevent rapid clicks

    setIsScrolling(true);
    scrollToElement(sectionId, 600);

    // Reset after animation completes
    setTimeout(() => setIsScrolling(false), 700);
  };

  return (
    <main>
      <div className="hero-content">
        <p className="hero-greeting">
          Hi, I'm <span className="hero-name">Husnain</span>
        </p>
        <h1 className="hero-title">
          <div className="crafting">
            Full-Stack Engineer.
          </div>
          <div className="experiences">
            AI-Native, by design.<span className="terminal-cursor u-mono" aria-hidden="true">_</span>
          </div>
        </h1>

        <p className="hero-description">
          I build scalable backend systems with secure APIs, real-time data processing, and robust data architectures — and increasingly bake AI directly into them, from computer vision pipelines to async ML workflows. Full-stack end to end: web, mobile, and the AI in between.
        </p>

        <div className="cta-container">
          <button
            className={`btn btn-primary ${isScrolling ? 'scrolling' : ''}`}
            onClick={() => handleScrollToSection('skills-section')}
            disabled={isScrolling}
          >
            <span>MY SKILLS</span>
            <span className="btn-arrow">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14M12 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          <button
            className={`btn btn-secondary ${isScrolling ? 'scrolling' : ''}`}
            onClick={() => handleScrollToSection('projects-section')}
            disabled={isScrolling}
          >
            <span>VIEW PROJECTS</span>
            <span className="btn-arrow">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14M12 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </main>
  )
}

export default Hero
