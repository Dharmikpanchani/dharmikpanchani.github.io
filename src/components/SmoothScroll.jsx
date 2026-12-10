import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './SmoothScroll.css'

let lenisInstance = null
/** Shared Lenis instance (null on reduced-motion or before mount). */
export const getLenis = () => lenisInstance

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/*
 * Elements that get a scroll-reveal automatically on every page.
 * Anything already animated by its own system (.reveal / project cards /
 * modal) is skipped so nothing animates twice.
 */
const AUTO_REVEAL = [
  '.card',
  '.marquee-outer',
  '.timeline-item',
  '.skill-bar-item',
  '.tech-badge',
  '.contact-info-item',
].join(',')

function useAutoReveal(pathname) {
  useEffect(() => {
    if (reducedMotion()) return
    const root = document.querySelector('.main-content')
    if (!root) return

    let io
    // wait a frame so the new route has rendered
    const raf = requestAnimationFrame(() => {
      const tall = window.innerHeight * 1.1
      const els = [...root.querySelectorAll(AUTO_REVEAL)].filter((el) => {
        if (
          el.classList.contains('reveal') ||
          el.classList.contains('sr') ||
          el.closest('.pm-backdrop')
        )
          return false
        // inside a small .reveal block → it already animates as one piece.
        // inside a tall one (e.g. a whole resume column) → animate items
        // individually, otherwise nothing would move while scrolling.
        const wrapper = el.closest('.reveal')
        return !wrapper || wrapper.offsetHeight > tall
      })

      els.forEach((el) => el.classList.add('sr'))

      // Section heads (title → subtitle → divider play in sequence)
      const heads = [...root.querySelectorAll('.section-title')]
        .map((t) => t.parentElement)
        .filter((h) => h && !h.classList.contains('sr-head'))
      heads.forEach((h) => h.classList.add('sr-head'))

      io = new IntersectionObserver(
        (entries) => {
          // Elements that enter together are staggered in reading order
          // (top→bottom, left→right), so a row of cards cascades in.
          const entering = entries
            .filter((e) => e.isIntersecting)
            .sort(
              (a, b) =>
                a.boundingClientRect.top - b.boundingClientRect.top ||
                a.boundingClientRect.left - b.boundingClientRect.left
            )
          entering.forEach((entry, i) => {
            entry.target.style.setProperty('--sr-i', Math.min(i, 6))
            entry.target.classList.add('sr-in')
            io.unobserve(entry.target)
          })
        },
        { threshold: 0, rootMargin: '0px 0px -8% 0px' }
      )
      ;[...heads, ...els].forEach((el) => io.observe(el))
    })

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [pathname])
}

function SmoothScroll() {
  const { pathname } = useLocation()
  const barRef = useRef(null)

  // Lenis inertia scrolling (desktop wheel/trackpad; touch keeps native feel)
  useEffect(() => {
    // Refresh always starts at the top, so the hero intro plays and every
    // section below reveals as you scroll to it (instead of the browser
    // restoring a mid-page position with everything already shown).
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    if (reducedMotion()) return
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
    })
    lenisInstance = lenis

    let raf
    const loop = (time) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])

  // New page → jump to top instantly so its entrance animations play
  useEffect(() => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
  }, [pathname])

  // Top scroll-progress bar
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  useAutoReveal(pathname)

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />
}

export default SmoothScroll
