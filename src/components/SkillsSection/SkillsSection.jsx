import React, { useEffect, useRef } from 'react'
import SpinningHexagons from '../SpinningHexagons'
import GeometricBackground from '../GeometricBackground'
import '../../styles/SkillsSection.css'

const SkillsSection = () => {
  const skillCategoriesRef = useRef([])

  useEffect(() => {
    let hasAnimated = false;
    let observer = null;

    const triggerAnimation = () => {
      if (hasAnimated) return;
      hasAnimated = true;

      import('../../utils/gsap')
        .then(({ fadeInBatch }) => {
          const elements = skillCategoriesRef.current.filter((el) => el);
          if (elements.length > 0) {
            fadeInBatch(elements, 0.05); // Faster stagger
          }
        })
        .catch((error) => {
          console.warn('GSAP failed, using CSS fallback', error);
          skillCategoriesRef.current.forEach((el) => {
            if (el) {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
              el.style.transition = 'all 0.5s ease';
            }
          });
        });
    };

    // Use IntersectionObserver for better performance
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          triggerAnimation();
          observer.disconnect(); // Stop observing after animation
        }
      },
      { threshold: 0.2, rootMargin: '0px' }
    );

    const section = document.getElementById('skills-section');
    if (section) {
      observer.observe(section);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, []);

  const skills = [
    {
      title: 'Backend Engineering',
      items: [
        'REST API design & development',
        'Authentication & Authorization (JWT, RBAC)',
        'Schema & data modeling',
        'Transaction handling & data integrity',
        'API testing & validation',
      ],
    },
    {
      title: 'Programming Languages',
      items: ['JavaScript / TypeScript', 'Java', 'Python', 'C++'],
    },
    {
      title: 'Frameworks & Libraries',
      items: [
        'Node.js, Express.js',
        'Spring Boot, Spring Security',
        'FastAPI',
        'React.js, Next.js (working knowledge)',
      ],
    },
    {
      title: 'Databases & Caching',
      items: ['PostgreSQL, MySQL', 'MongoDB', 'Redis', 'Firebase'],
    },
    {
      title: 'DevOps & Tooling',
      items: [
        'Docker, Docker Compose',
        'Kubernetes (basics)',
        'Git & GitHub',
        'CI/CD fundamentals',
      ],
    },
    {
      title: 'Other',
      items: [
        'System & backend architecture',
        'Debugging & performance optimization',
        'Unit & integration testing',
        'Basic UI/UX collaboration (Figma)',
      ],
    },
  ]

  return (
    <section id="skills-section" className="skills-section" data-section="skills">
      <SpinningHexagons />
      <GeometricBackground />
      <div className="skills-container">
        {/* Section Header */}
        <div className="skills-header">
          <span className="skills-badge">My Skills</span>
          <h2 className="skills-heading">Skills</h2>
          <p className="skills-subheading">
            The skills, tools and technologies I use to bring your products to life:
          </p>
        </div>

        <div className="skills-grid">
          {skills.map((skill, index) => (
            <div
              key={index}
              className="skill-card"
              ref={(el) => (skillCategoriesRef.current[index] = el)}
            >
              <h3 className="skill-category">{skill.title}</h3>
              <ul className="skill-list">
                {skill.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="skill-item">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SkillsSection
