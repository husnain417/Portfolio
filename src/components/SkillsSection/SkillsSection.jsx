import React, { useEffect, useMemo, useRef } from 'react'
import SpinningHexagons from '../SpinningHexagons'
import GeometricBackground from '../GeometricBackground'
import '../../styles/SkillsSection.css'

const SkillsSection = () => {
  const skillClustersRef = useRef([])

  const getLogoSrc = (simpleIconsName) =>
    `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${simpleIconsName}.svg`

  // Map existing skill strings to logos (Simple Icons) without inventing any new skills.
  // We only add logos for tech terms that already appear in the existing data.
  const getLogosForSkillLabel = (label) => {
    const lower = String(label).toLowerCase()
    const logos = []

    // Languages
    if (lower === 'javascript') logos.push({ name: 'javascript', alt: 'JavaScript logo' })
    if (lower === 'typescript') logos.push({ name: 'typescript', alt: 'TypeScript logo' })
    if (lower === 'python') logos.push({ name: 'python', alt: 'Python logo' })
    if (lower === 'java') logos.push({ name: 'java', alt: 'Java logo' })
    if (lower === 'c++') logos.push({ name: 'cplusplus', alt: 'C++ logo' })

    // Frontend
    if (lower.includes('react native')) logos.push({ name: 'react', alt: 'React Native logo' })
    if (lower.includes('react.js') || lower === 'react.js') logos.push({ name: 'react', alt: 'React logo' })
    if (lower.includes('next.js') || lower === 'next.js') logos.push({ name: 'nextdotjs', alt: 'Next.js logo' })
    if (lower === 'html5') logos.push({ name: 'html5', alt: 'HTML5 logo' })
    if (lower === 'css3') logos.push({ name: 'css3', alt: 'CSS3 logo' })
    if (lower === 'figma') logos.push({ name: 'figma', alt: 'Figma logo' })

    // Backend
    if (lower.includes('node.js') || lower === 'node.js') logos.push({ name: 'nodedotjs', alt: 'Node.js logo' })
    if (lower.includes('express.js') || lower === 'express.js') logos.push({ name: 'express', alt: 'Express.js logo' })
    if (lower.includes('spring boot')) logos.push({ name: 'springboot', alt: 'Spring Boot logo' })
    if (lower.includes('fastapi')) logos.push({ name: 'fastapi', alt: 'FastAPI logo' })
    if (lower === 'rest apis' || lower === 'rest api' || lower === 'rest') {
      // Best-effort: OpenAPI is the closest recognizable spec icon
      logos.push({ name: 'openapiinitiative', alt: 'OpenAPI logo' })
    }

    // Databases
    if (lower === 'mongodb') logos.push({ name: 'mongodb', alt: 'MongoDB logo' })
    if (lower === 'postgresql') logos.push({ name: 'postgresql', alt: 'PostgreSQL logo' })
    if (lower === 'mysql') logos.push({ name: 'mysql', alt: 'MySQL logo' })
    if (lower === 'redis') logos.push({ name: 'redis', alt: 'Redis logo' })

    // Cloud & DevOps
    if (lower === 'docker') logos.push({ name: 'docker', alt: 'Docker logo' })
    if (lower.includes('docker compose')) logos.push({ name: 'docker', alt: 'Docker Compose logo' })
    if (lower.includes('github actions')) logos.push({ name: 'githubactions', alt: 'GitHub Actions logo' })
    if (lower.startsWith('aws')) {
      // Prefer service icons since the label explicitly lists them
      logos.push({ name: 'amazonec2', alt: 'AWS EC2 logo' })
      logos.push({ name: 'amazons3', alt: 'AWS S3 logo' })
      logos.push({ name: 'awslambda', alt: 'AWS Lambda logo' })
    }

    // Tools
    if (lower === 'git') logos.push({ name: 'git', alt: 'Git logo' })
    if (lower === 'github') logos.push({ name: 'github', alt: 'GitHub logo' })
    if (lower === 'postman') logos.push({ name: 'postman', alt: 'Postman logo' })
    if (lower === 'vs code' || lower === 'vscode') logos.push({ name: 'visualstudiocode', alt: 'VS Code logo' })
    if (lower === 'cursor') {
      // Best-effort: if Simple Icons adds it, this will work; otherwise it falls back.
      logos.push({ name: 'cursor', alt: 'Cursor logo' })
    }

    return logos
  }

  useEffect(() => {
    let hasAnimated = false;
    let observer = null;

    const triggerAnimation = () => {
      if (hasAnimated) return;
      hasAnimated = true;

      import('../../utils/gsap')
        .then(({ fadeInBatch }) => {
          const elements = skillClustersRef.current.filter((el) => el);
          if (elements.length > 0) {
            // Stagger by category cluster (not individual tiles)
            fadeInBatch(elements, 0.12);
          }
        })
        .catch((error) => {
          console.warn('GSAP failed, using CSS fallback', error);
          skillClustersRef.current.forEach((el) => {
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

  // Source-of-truth skills (use exactly the categories/items provided in the brief).
  const skills = useMemo(() => ([
    {
      title: 'Languages',
      items: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++'],
    },
    {
      title: 'Frontend',
      items: ['React.js', 'Next.js', 'React Native', 'HTML5', 'CSS3', 'Figma'],
    },
    {
      title: 'Backend',
      items: ['Node.js', 'Express.js', 'Spring Boot', 'FastAPI', 'REST APIs'],
    },
    {
      title: 'Databases',
      items: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
    },
    {
      title: 'Cloud & DevOps',
      items: ['Docker', 'Docker Compose', 'CI/CD (GitHub Actions)', 'AWS (EC2, S3, Lambda)'],
    },
    {
      title: 'Tools',
      items: ['Git', 'GitHub', 'Postman', 'Cursor', 'VS Code'],
    },
  ]), [])

  // “Skill Clusters”: map categories 1:1 (no invented categories).
  const clusters = useMemo(() => {
    const map = [
      { eyebrow: 'LANGUAGES', titles: ['Languages'] },
      { eyebrow: 'FRONTEND', titles: ['Frontend'] },
      { eyebrow: 'BACKEND', titles: ['Backend'] },
      { eyebrow: 'DATABASES', titles: ['Databases'] },
      { eyebrow: 'CLOUD & DEVOPS', titles: ['Cloud & DevOps'] },
      { eyebrow: 'TOOLS', titles: ['Tools'] },
    ]

    const byTitle = new Map(skills.map((c) => [c.title, c.items]))

    const out = map.map((group) => {
      const items = group.titles.flatMap((t) => byTitle.get(t) ?? [])
      return {
        id: group.eyebrow.toLowerCase(),
        eyebrow: group.eyebrow,
        title: group.titles.length === 1 ? group.titles[0] : group.titles.join(' + '),
        items,
      }
    }).filter((g) => g.items.length > 0)

    return out
  }, [skills])

  const makeHoneycombRows = (items) => {
    // Offset-row honeycomb: 3,2,3,2... but adapt for small counts.
    const rows = []
    let i = 0
    let rowSize = 3
    while (i < items.length) {
      const remaining = items.length - i
      const size = Math.max(1, Math.min(rowSize, remaining))
      rows.push(items.slice(i, i + size))
      i += size
      rowSize = rowSize === 3 ? 2 : 3
    }
    return rows
  }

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

        <div className="skills-clusters">
          {clusters.map((cluster, clusterIndex) => {
            const rows = makeHoneycombRows(cluster.items)
            return (
              <div
                key={cluster.id}
                className="skill-cluster"
                ref={(el) => (skillClustersRef.current[clusterIndex] = el)}
                aria-label={`${cluster.eyebrow} skills`}
              >
                <div className="skill-cluster-header">
                  <div className="skill-cluster-eyebrow u-mono">{cluster.eyebrow}</div>
                  <div className="skill-cluster-rule" aria-hidden="true" />
                </div>

                <div className="hex-cluster" role="list">
                  {rows.map((row, rowIndex) => (
                    <div
                      key={`${cluster.id}-row-${rowIndex}`}
                      className={`hex-row ${rowIndex % 2 === 1 ? 'offset' : ''}`}
                      role="list"
                    >
                      {row.map((label, idx) => (
                        <button
                          key={`${cluster.id}-${rowIndex}-${idx}`}
                          className="hex-tile"
                          type="button"
                          aria-label={label}
                        >
                          {(() => {
                            const logos = getLogosForSkillLabel(label)
                            if (logos.length > 0) {
                              return (
                                <span className="hex-logos" aria-hidden="true">
                                  {logos.map((logo) => (
                                    <img
                                      key={logo.name}
                                      className="hex-logo"
                                      src={getLogoSrc(logo.name)}
                                      alt={logo.alt}
                                      loading="lazy"
                                      onError={(e) => {
                                        // If a specific logo URL doesn't exist, don't break tile layout.
                                        e.currentTarget.style.display = 'none'
                                      }}
                                    />
                                  ))}
                                </span>
                              )
                            }

                            return (
                              <span className="hex-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                  <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" />
                                </svg>
                              </span>
                            )
                          })()}
                          <span className="hex-label">{label}</span>
                        </button>
                      ))}
            </div>
          ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default SkillsSection
