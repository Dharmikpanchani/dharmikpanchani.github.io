import { lazy, Suspense, useRef, useState, useCallback } from 'react'
import { NavLink } from 'react-router-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import './About.css'
import myImg from '../assets/images/jpg/dharmik.jpg'
import { projects, techItems } from '../common/StaticData'
import ProjectModal from '../components/ProjectModal'

// three.js is code-split so it never blocks the first paint
const HeroWaveField = lazy(() => import('../components/three/HeroWaveField'))
const NetworkOrb = lazy(() => import('../components/three/NetworkOrb'))

function About() {
  const heroRef = useScrollReveal()
  const frameRef = useRef(null)
  const [activeProject, setActiveProject] = useState(null)
  const closeModal = useCallback(() => setActiveProject(null), [])

  // 3D tilt of the photo card following the cursor
  const handleTilt = (e) => {
    const el = frameRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--ry', `${x * 14}deg`)
    el.style.setProperty('--rx', `${-y * 14}deg`)
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
  }
  const resetTilt = () => {
    const el = frameRef.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }

  return (
    <div className="about-page">
      {/* ── Hero ─────────────────────────────── */}
      <section className="hero-section">
        <Suspense fallback={null}>
          <HeroWaveField />
        </Suspense>
        <div className="hero-grid-overlay" aria-hidden="true" />
        <div className="container hero-container">
          <div className="hero-content reveal" ref={heroRef}>
            {/* Left Text */}
            <div className="hero-text">
              <p className="hero-greeting">Hello, I'm</p>
              <h1 className="hero-name">
                <span className="gradient-text">Dharmik Panchani</span>
              </h1>
              <p className="hero-title">MERN Stack Developer</p>
              
              <p className="hero-description">
                I am a passionate MERN Stack Developer with 3+ years of experience building scalable, responsive, and high-performance web applications. I specialize in modern frontend development using React.js, JavaScript, and Redux, along with backend technologies like Node.js and MongoDB.
              </p>
              <p className="hero-description">
                I enjoy creating intuitive user interfaces, writing clean and maintainable code, and delivering high-quality digital products that provide excellent user experiences.
              </p>

              {/* Action Buttons */}
              <div className="hero-actions">
                <NavLink to="/contact" className="btn-primary">
                  Get In Touch
                </NavLink>
                <NavLink to="/resume" className="btn-secondary">
                  View Resume
                </NavLink>
              </div>
            </div>

            {/* Right Profile Visual Frame */}
            <div className="hero-visual-col">
              <div
                className="hero-card-frame"
                ref={frameRef}
                onPointerMove={handleTilt}
                onPointerLeave={resetTilt}
              >
                <Suspense fallback={null}>
                  <NetworkOrb />
                </Suspense>
                <div className="hero-ambient-glow" />
                <div className="hero-image-container">
                  <div className="hero-image-sheen" aria-hidden="true" />
                  <img
                    src={myImg}
                    alt="Dharmik Panchani"
                    className="profile-img"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech Stack Marquee ───────────────── */}
      <section className="section-bg tech-section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Tech Stack</h2>
            <p className="section-subtitle">Technologies I work with</p>
            <div className="divider" />
          </div>
        </div>

        {/* Marquee — full width */}
        <div className="marquee-outer">
          <div className="marquee-track">
            {[...techItems, ...techItems].map((tech, i) => (
              <div 
                key={i} 
                className="tech-slide-card" 
                onClick={() => window.open(tech.doc, "_blank")}
              >
                {tech?.logo ? (
                  <img
                    src={tech.logo}
                    alt={tech.name}
                    className="slide-logo"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                      const fallback = e.currentTarget.parentElement?.querySelector('.tech-slide-fallback')
                      if (fallback) fallback.style.display = 'flex'
                    }}
                  />
                ) : null}
                <span
                  className="tech-slide-icon tech-slide-fallback"
                  style={{
                    color: tech.color,
                    backgroundColor: tech.color + '22',
                    border: `1px solid ${tech.color}40`,
                    display: tech?.logo ? 'none' : 'flex',
                  }}
                >
                  {tech.symbol}
                </span>
                <span className="tech-slide-name">{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Projects ─────────────────────────── */}
      <section className="page-section">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Projects</h2>
            <p className="section-subtitle">Selected work I've contributed to</p>
            <div className="divider" />
          </div>

          <div className="projects-grid">
            {projects.map((project) => {
              const MAX_TECH = 4
              const extraTech = project.technologies.length - MAX_TECH
              return (
                <div
                  key={project.name}
                  className="project-card card"
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
                    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details of ${project.name}`}
                  onClick={() => setActiveProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setActiveProject(project)
                    }
                  }}
                >
                  <div className="project-accent-line" />

                  <div className="project-header">
                    <div>
                      <h3 className="project-name">{project.name}</h3>
                      <span className="project-role">{project.role}</span>
                    </div>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-link-btn"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                        Live
                      </a>
                    )}
                  </div>

                  <p className="project-summary">{project.points[0]}</p>

                  <div className="project-tech">
                    {project.technologies.slice(0, MAX_TECH).map((tech) => (
                      <span key={tech} className="badge">{tech}</span>
                    ))}
                    {extraTech > 0 && <span className="badge badge-more">+{extraTech}</span>}
                  </div>

                  <div className="project-card-footer">
                    <span className="project-more">
                      View details
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <ProjectModal project={activeProject} onClose={closeModal} />
    </div>
  )
}

export default About
