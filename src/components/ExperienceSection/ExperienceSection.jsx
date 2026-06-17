import React, { useEffect, useRef } from 'react'
import SpinningHexagons from '../SpinningHexagons'
import GeometricBackground from '../GeometricBackground'
import '../../styles/ExperienceSection.css'

const ExperienceSection = () => {
    const timelineRef = useRef(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible')
                        // Optional: Unobserve after visible if you only want it to run once
                        // observer.unobserve(entry.target)
                    }
                })
            },
            { threshold: 0.1 }
        )

        // Select the rows or cards to animate
        const items = timelineRef.current.querySelectorAll('.timeline-node, .experience-card')
        items.forEach((item) => {
            // Initial state handled by class or inline
            item.style.opacity = '0'
            item.style.transform = 'translateY(20px)'
            item.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out'

            // Add visible class logic via observer callback above
            // But wait, the callback uses entry.target.style
            // Let's keep the inline style logic for consistency with previous components
        })

        // Re-define observer for inline style manipulation
        const styleObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1'
                    entry.target.style.transform = 'translateY(0)'
                }
            })
        }, { threshold: 0.1 })

        items.forEach(item => styleObserver.observe(item))

        return () => styleObserver.disconnect()
    }, [])

    const experiences = [
        {
            date: 'Nov 2024 – Mar 2026',
            title: 'Full Stack Developer',
            company: 'Rubrix Code',
            description: 'Developed 8+ full-stack web applications using Node.js, React.js, Next.js, MongoDB, and REST APIs across multiple client projects. Built secure backend systems with JWT authentication, RBAC, modular architecture, and frontend-backend integrations in fast-paced development cycles.',
        },
        {
            date: 'Jun 2023 – Aug 2023',
            title: 'Backend Intern',
            company: 'Sofit Consultancy',
            description: 'Developed backend APIs and transaction workflows for a banking application, gaining hands-on experience with role-based access control, middleware architecture, and service integration.',
        }
    ]

    return (
        <section id="experience-section" className="experience-section" data-section="experience">
            <SpinningHexagons />
            <GeometricBackground />
            <div className="experience-container">
                <div className="experience-header">
                    <span className="experience-badge">Experience</span>
                    <h2 className="experience-heading">Work History</h2>
                </div>

                <div className="timeline" ref={timelineRef}>
                    <div className="timeline-line"></div>

                    {experiences.map((exp, index) => (
                        <div key={index} className="timeline-row">
                            <div className="timeline-node"></div>
                            <div className={`experience-card ${index % 2 === 0 ? 'left' : 'right'}`}>
                                <span className="experience-date">{exp.date}</span>
                                <h3 className="experience-title">{exp.title}</h3>
                                <h4 className="experience-company">{exp.company}</h4>
                                <p className="experience-description">{exp.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default ExperienceSection
