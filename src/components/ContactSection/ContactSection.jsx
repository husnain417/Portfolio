import React from 'react'
import { Mail, Linkedin, Github, FileText } from 'lucide-react'
import '../../styles/ContactSection.css'
import SpinningHexagons from '../SpinningHexagons'
import GeometricBackground from '../GeometricBackground'

const ContactSection = () => {
    return (
        <section id="contact-section" className="contact-section" data-section="contact">
            <SpinningHexagons />
            <GeometricBackground />
            <div className="contact-container">
                {/* Header */}
                <div className="contact-header">
                    <div className="contact-icon">
                        <Mail size={24} />
                    </div>
                    <h2 className="contact-title">Contact</h2>
                    <p className="contact-intro">
                        Open to backend and software engineering opportunities. Feel free to reach out.
                    </p>
                </div>

                {/* Contact Grid - ALL SAME SIZE */}
                <div className="contact-grid">
                    {/* Email */}
                    <a href="mailto:ihusnain417@gmail.com" className="contact-card email">
                        <Mail className="contact-card-icon" size={28} />
                        <span className="contact-card-label">Email</span>
                        <span className="contact-card-value">ihusnain417@gmail.com</span>
                    </a>

                    {/* LinkedIn */}
                    <a
                        href="https://www.linkedin.com/in/ghulam-husnain-48b857315/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-card"
                    >
                        <Linkedin className="contact-card-icon" size={28} />
                        <span className="contact-card-label">LinkedIn</span>
                        <span className="contact-card-value">linkedin.com/in/ghulam-husnain</span>
                    </a>

                    {/* GitHub */}
                    <a
                        href="https://github.com/husnain417"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-card"
                    >
                        <Github className="contact-card-icon" size={28} />
                        <span className="contact-card-label">GitHub</span>
                        <span className="contact-card-value">github.com/husnain417</span>
                    </a>

                    {/* Resume */}
                    <a href="/assets/projects/Husnain_resume.pdf" download className="contact-card resume">
                        <FileText className="contact-card-icon" size={28} />
                        <span className="contact-card-label">Resume</span>
                        <span className="contact-card-value">Download Resume</span>
                    </a>
                </div>
            </div>
        </section>
    )
}

export default ContactSection
