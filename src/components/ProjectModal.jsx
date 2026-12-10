import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getLenis } from './SmoothScroll'
import './ProjectModal.css'

function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!project) return
    const prevFocus = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    getLenis()?.stop() // freeze page scroll behind the modal
    closeRef.current?.focus({ preventScroll: true })

    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      getLenis()?.start()
      document.removeEventListener('keydown', onKey)
      prevFocus?.focus?.({ preventScroll: true })
    }
  }, [project, onClose])

  if (!project) return null

  return createPortal(
    <div className="pm-backdrop" onClick={onClose}>
      <div
        className="pm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pm-accent" />

        <header className="pm-header">
          <div>
            <h3 id="pm-title" className="pm-title">{project.name}</h3>
            <span className="pm-role">{project.role}</span>
          </div>
          <button ref={closeRef} className="pm-close" onClick={onClose} aria-label="Close project details">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div className="pm-body" data-lenis-prevent>
          <section>
            <p className="pm-label">Overview</p>
            <ul className="pm-points">
              {project.points.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </section>

          {project.features?.length > 0 && (
            <section>
              <p className="pm-label">Key Features</p>
              <ul className="pm-features">
                {project.features.map((feature, i) => (
                  <li key={i}>{feature}</li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <p className="pm-label">Tech Stack</p>
            <div className="pm-tech">
              {project.technologies.map((tech) => (
                <span key={tech} className="badge">{tech}</span>
              ))}
            </div>
          </section>
        </div>

        {project.url && (
          <footer className="pm-footer">
            <span className="pm-url">{project.url}</span>
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-primary pm-visit">
              <ExternalIcon />
              Visit Live Site
            </a>
          </footer>
        )}
      </div>
    </div>,
    document.body
  )
}

export default ProjectModal
