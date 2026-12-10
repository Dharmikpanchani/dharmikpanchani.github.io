import * as THREE from 'three'

/**
 * Per-theme palettes for the WebGL scenes.
 * Dark  → glowing neon on black (additive blending).
 * Light → deep, ink-like jewel tones on white (normal blending),
 *         so particles read as crisp colour instead of washing out.
 */
export const SCENE_THEMES = {
  dark: {
    a: new THREE.Color('#00f2fe'), // cyan
    b: new THREE.Color('#818cf8'), // indigo
    c: new THREE.Color('#38bdf8'), // sky
    pulse: new THREE.Color('#ffffff'),
    blending: THREE.AdditiveBlending,
    alpha: 1.0,
    lineOpacity: 0.32,
    ringOpacity: 0.45,
  },
  light: {
    a: new THREE.Color('#0369a1'), // deep sky
    b: new THREE.Color('#6d28d9'), // violet
    c: new THREE.Color('#4f46e5'), // indigo
    pulse: new THREE.Color('#db2777'), // pink packets pop on white
    blending: THREE.NormalBlending,
    alpha: 0.85,
    lineOpacity: 0.18,
    ringOpacity: 0.3,
  },
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function createRenderer(el) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  // phones have very dense screens but weaker GPUs → cap lower there
  const isSmall = window.matchMedia?.('(max-width: 768px)').matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75))
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  renderer.domElement.style.display = 'block'
  el.appendChild(renderer.domElement)
  return renderer
}

/** Keeps renderer + camera sized to the element. */
export function observeSize(el, renderer, camera, onResize) {
  const resize = () => {
    const w = el.clientWidth || 1
    const h = el.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    onResize?.(w, h)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(el)
  return () => ro.disconnect()
}

/**
 * rAF loop that pauses when the element is off-screen or the tab is hidden.
 * With reduced motion it renders a single still frame.
 * Returns { stop, renderOnce }.
 */
export function startLoop(el, frame) {
  let raf = 0
  let inView = true
  let last = performance.now()
  let t = 0

  if (prefersReducedMotion()) {
    t = 2.5
    frame(t, 0, true)
    return { stop: () => {}, renderOnce: () => frame(t, 0, true) }
  }

  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    t += dt
    frame(t, dt, false)
    raf = requestAnimationFrame(loop)
  }
  const start = () => {
    if (!raf && inView && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
  }
  const pause = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    inView ? start() : pause()
  })
  io.observe(el)
  const onVis = () => (document.hidden ? pause() : start())
  document.addEventListener('visibilitychange', onVis)
  start()

  return {
    stop: () => {
      pause()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    },
    renderOnce: () => {
      if (!raf) frame(t, 0, true)
    },
  }
}

/** Soft round point sprite shared by the particle materials. */
export const DOT_FRAGMENT = /* glsl */ `
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, a * vAlpha * uAlpha);
  }
`

export const easeOutCubic = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3)

export function disposeScene(scene) {
  scene.traverse((obj) => {
    obj.geometry?.dispose()
    if (obj.material) {
      ;(Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose())
    }
  })
}
