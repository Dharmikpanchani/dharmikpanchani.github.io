import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useTheme } from '../../context/ThemeContext'
import {
  SCENE_THEMES,
  createRenderer,
  observeSize,
  startLoop,
  DOT_FRAGMENT,
  disposeScene,
} from './threeUtils'

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uPixelRatio;
  uniform vec2  uMouse;
  uniform float uMouseStrength;
  uniform vec2  uShockPos;
  uniform float uShockAge;
  uniform float uScroll;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  attribute float aRand;
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Layered travelling waves → organic "data ocean"
    float w = sin(p.x * 0.32 + uTime * 0.7) * 0.55
            + cos(p.z * 0.42 + uTime * 0.55) * 0.45
            + sin((p.x + p.z) * 0.18 + uTime * 0.35) * 0.5
            + sin(p.x * 1.1 - p.z * 0.7 + uTime * 1.3) * 0.08;

    // Ripple radiating from the cursor
    float d = distance(p.xz, uMouse);
    float ripple = sin(d * 1.5 - uTime * 3.2) * exp(-d * 0.32) * 1.1 * uMouseStrength;
    // Lift under the cursor
    ripple += exp(-d * d * 0.08) * 0.9 * uMouseStrength;

    // Shockwave ring from a click / tap
    float sd = distance(p.xz, uShockPos);
    float front = uShockAge * 11.0;
    float ring = exp(-pow(sd - front, 2.0) * 0.35) * exp(-uShockAge * 1.1) * 1.8;
    ripple += ring;

    float h = (w * (1.0 + uScroll * 0.8) + ripple) * uIntro;
    p.y += h;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float depth = -mv.z;
    gl_PointSize = min((1.6 + aRand * 1.8 + max(ripple, 0.0) * 1.2) * (11.0 / depth), 6.5) * uPixelRatio;

    float k = smoothstep(-1.3, 1.5, h);
    vec3 col = mix(uColorB, uColorA, k);
    col = mix(col, uColorC, smoothstep(0.6, 1.0, aRand) * 0.6);
    vColor = col;

    float fadeFar  = smoothstep(38.0, 10.0, depth);
    float fadeSide = smoothstep(30.0, 18.0, abs(p.x));
    vAlpha = fadeFar * fadeSide * (0.3 + 0.7 * k) * uIntro;
  }
`

export default function HeroWaveField() {
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = createRenderer(el)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100)
    const camBase = new THREE.Vector3(0, 3.4, 10)
    const lookAt = new THREE.Vector3(0, 0, -4)
    camera.position.copy(camBase)
    camera.lookAt(lookAt)

    // ── Particle grid ───────────────────────────────
    const small = window.innerWidth < 768
    const COLS = small ? 110 : 190
    const ROWS = small ? 50 : 75
    const W = 64
    const D = 36
    const count = COLS * ROWS
    const positions = new Float32Array(count * 3)
    const rand = new Float32Array(count)
    let i = 0
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        // slight jitter so it reads as particles, not a rigid grid
        positions[i * 3] = (c / (COLS - 1) - 0.5) * W + (Math.random() - 0.5) * 0.15
        positions[i * 3 + 1] = 0
        positions[i * 3 + 2] = 6 - (r / (ROWS - 1)) * D + (Math.random() - 0.5) * 0.15
        rand[i] = Math.random()
        i++
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))

    const palette = SCENE_THEMES[document.documentElement.dataset.theme] || SCENE_THEMES.dark
    const uniforms = {
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uMouse: { value: new THREE.Vector2(0, -6) },
      uMouseStrength: { value: 0 },
      uShockPos: { value: new THREE.Vector2(0, -6) },
      uShockAge: { value: 99 },
      uScroll: { value: 0 },
      uColorA: { value: palette.a.clone() },
      uColorB: { value: palette.b.clone() },
      uColorC: { value: palette.c.clone() },
      uAlpha: { value: palette.alpha },
    }
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: DOT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: palette.blending,
    })
    scene.add(new THREE.Points(geometry, material))

    // ── Pointer → ripple position on the y=0 plane ──
    const raycaster = new THREE.Raycaster()
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const ndc = new THREE.Vector2()
    const hit = new THREE.Vector3()
    const mouseTarget = new THREE.Vector2(0, -6)
    const camOffset = new THREE.Vector2()
    let mouseActive = 0
    let lastPointer = -10 // seconds; drives the ambient "auto ripple" for touch devices
    let now = 0

    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      if (e.clientY < rect.top || e.clientY > rect.bottom) {
        mouseActive = 0
        return
      }
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      )
      camOffset.set(ndc.x, ndc.y)
      raycaster.setFromCamera(ndc, camera)
      if (raycaster.ray.intersectPlane(plane, hit)) {
        mouseTarget.set(hit.x, hit.z)
        mouseActive = 1
      } else {
        mouseActive = 0.4
      }
      if (e.pointerType === 'mouse') lastPointer = now
    }
    const onDown = (e) => {
      const rect = el.getBoundingClientRect()
      if (e.clientY < rect.top || e.clientY > rect.bottom) return
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      )
      raycaster.setFromCamera(ndc, camera)
      // above the horizon → drop the wave in the middle distance instead
      if (!raycaster.ray.intersectPlane(plane, hit)) hit.set(ndc.x * 8, 0, -6)
      uniforms.uShockPos.value.set(hit.x, hit.z)
      uniforms.uShockAge.value = 0
    }
    const onScroll = () => {
      uniforms.uScroll.value = Math.min(window.scrollY / (el.clientHeight || 1), 1)
    }
    const onLeave = () => (mouseActive = 0)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    const unobserve = observeSize(el, renderer, camera)

    const loop = startLoop(el, (t, dt, still) => {
      uniforms.uTime.value = t
      now = t
      uniforms.uShockAge.value += dt

      // No mouse recently (phones/tablets) → a slow wandering ripple keeps it alive
      if (t - lastPointer > 2.5) {
        mouseTarget.set(Math.sin(t * 0.23) * 9, -5 + Math.cos(t * 0.31) * 5)
        mouseActive = 0.65
        camOffset.set(Math.sin(t * 0.17) * 0.5, 0)
      }
      uniforms.uIntro.value = still ? 1 : Math.min(1, uniforms.uIntro.value + dt * 0.6)
      const ease = 1 - Math.pow(0.002, dt) // frame-rate independent smoothing
      uniforms.uMouse.value.lerp(mouseTarget, ease)
      uniforms.uMouseStrength.value += (mouseActive - uniforms.uMouseStrength.value) * ease * 0.6

      // subtle parallax drift of the camera
      camera.position.x += (camBase.x + camOffset.x * 1.2 - camera.position.x) * ease * 0.5
      const scroll = uniforms.uScroll.value
      camera.position.y += (camBase.y + camOffset.y * 0.5 + scroll * 2.2 - camera.position.y) * ease * 0.5
      camera.lookAt(lookAt)
      renderer.render(scene, camera)
    })

    apiRef.current = { uniforms, material, renderOnce: loop.renderOnce }

    return () => {
      loop.stop()
      unobserve()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerleave', onLeave)
      disposeScene(scene)
      renderer.dispose()
      renderer.domElement.remove()
      apiRef.current = null
    }
  }, [])

  // Theme switch → recolour without rebuilding the scene
  useEffect(() => {
    const api = apiRef.current
    if (!api) return
    const p = SCENE_THEMES[theme] || SCENE_THEMES.dark
    api.uniforms.uColorA.value.copy(p.a)
    api.uniforms.uColorB.value.copy(p.b)
    api.uniforms.uColorC.value.copy(p.c)
    api.uniforms.uAlpha.value = p.alpha
    api.material.blending = p.blending
    api.material.needsUpdate = true
    api.renderOnce()
  }, [theme])

  return <div ref={mountRef} className="hero-wave-canvas" aria-hidden="true" />
}
