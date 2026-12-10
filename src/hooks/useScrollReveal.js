import { useEffect, useRef } from 'react'

export function useScrollReveal(options = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const revealEl = () => el.classList.add('revealed')

    if (!('IntersectionObserver' in window)) {
      revealEl()
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          revealEl()
          observer.unobserve(el)
        }
      },
      // Lower threshold so elements in viewport on refresh are caught immediately
      { threshold: 0.05, ...options }
    )

    // Wait for first browser paint before observing,
    // so elements already in viewport are detected correctly
    const frameId = requestAnimationFrame(() => {
      observer.observe(el)
    })

    // Only fall back to "show immediately" when IntersectionObserver is
    // unavailable — a timed fallback would reveal off-screen sections
    // before the user ever scrolls to them.
    const fallbackId = 'IntersectionObserver' in window ? 0 : setTimeout(revealEl, 0)

    return () => {
      cancelAnimationFrame(frameId)
      clearTimeout(fallbackId)
      observer.disconnect()
    }
  }, [])

  return ref
}
