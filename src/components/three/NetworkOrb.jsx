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
  easeOutCubic,
} from './threeUtils'

/*
 * "Full-stack network orb": a fibonacci sphere of nodes wired to their
 * nearest neighbours, with data packets travelling node → node along the
 * links, wrapped in two tilted orbit rings with satellites.
 */

const NODE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uEnergy;
  uniform float uAssemble;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3  aScatter;
  varying vec3  vColor;
  varying float vAlpha;
  void main() {
    // each node arrives at its own moment, easing out
    float k = clamp((uAssemble - aPhase * 0.7) / 0.9, 0.0, 1.0);
    k = 1.0 - pow(1.0 - k, 3.0);
    vec3 p = mix(aScatter, position, k);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.65 + 0.35 * sin(uTime * (1.4 + uEnergy) + aPhase * 6.2831);
    gl_PointSize = aSize * twinkle * (1.0 + uEnergy * 0.35) * uPixelRatio * (9.0 / -mv.z);
    // back-facing nodes are dimmer → gives the sphere depth
    float front = smoothstep(-2.6, 2.0, mv.z + 7.0);
    vColor = mix(uColorB, uColorA, front);
    vAlpha = mix(0.25, 1.0, front) * twinkle * (0.2 + 0.8 * k);
  }
`

const PULSE_VERTEX = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uEnergy;
  uniform float uPulseVis;
  uniform vec3  uColorA;
  uniform vec3  uColorP;
  attribute float aLife;
  varying vec3  vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (5.0 + uEnergy * 3.0) * uPixelRatio * (9.0 / -mv.z);
    vColor = mix(uColorA, uColorP, 0.55);
    vAlpha = (sin(aLife * 3.14159) * 0.95 + 0.05) * uPulseVis;
  }
`

function fibonacciSphere(n, radius) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = golden * i
    pts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(radius))
  }
  return pts
}

function circlePoints(radius, segments = 160) {
  const arr = []
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    arr.push(Math.cos(a) * radius, 0, Math.sin(a) * radius)
  }
  return new Float32Array(arr)
}

export default function NetworkOrb() {
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = createRenderer(el)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50)
    camera.position.set(0, 0, 7)

    const palette = SCENE_THEMES[document.documentElement.dataset.theme] || SCENE_THEMES.dark
    let pal = palette
    const root = new THREE.Group()
    const orb = new THREE.Group()
    root.add(orb)
    scene.add(root)

    // ── Nodes ─────────────────────────────────────
    const NODE_COUNT = 120
    const RADIUS = 2.45
    const nodes = fibonacciSphere(NODE_COUNT, RADIUS)
    const nodePos = new Float32Array(NODE_COUNT * 3)
    const nodeSize = new Float32Array(NODE_COUNT)
    const nodePhase = new Float32Array(NODE_COUNT)
    const nodeScatter = new Float32Array(NODE_COUNT * 3)
    const scatterDir = new THREE.Vector3()
    nodes.forEach((v, i) => {
      v.toArray(nodePos, i * 3)
      nodeSize[i] = Math.random() < 0.12 ? 4.5 : 2 + Math.random() * 1.6
      nodePhase[i] = Math.random()
      scatterDir
        .set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
        .normalize()
        .multiplyScalar(5 + Math.random() * 6)
      scatterDir.toArray(nodeScatter, i * 3)
    })
    const nodeGeo = new THREE.BufferGeometry()
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3))
    nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nodeSize, 1))
    nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nodePhase, 1))
    nodeGeo.setAttribute('aScatter', new THREE.BufferAttribute(nodeScatter, 3))

    const shared = {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uEnergy: { value: 0 },
      uAssemble: { value: 0 },
      uPulseVis: { value: 0 },
      uAlpha: { value: palette.alpha },
      uColorA: { value: palette.a.clone() },
      uColorB: { value: palette.b.clone() },
      uColorP: { value: palette.pulse.clone() },
    }
    const nodeMat = new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: NODE_VERTEX,
      fragmentShader: DOT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: palette.blending,
    })
    orb.add(new THREE.Points(nodeGeo, nodeMat))

    // ── Links: each node → its 3 nearest neighbours ──
    const edges = []
    const adjacency = nodes.map(() => [])
    const seen = new Set()
    nodes.forEach((a, i) => {
      nodes
        .map((b, j) => ({ j, d: a.distanceToSquared(b) }))
        .filter((o) => o.j !== i)
        .sort((x, y) => x.d - y.d)
        .slice(0, 3)
        .forEach(({ j }) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`
          if (seen.has(key)) return
          seen.add(key)
          edges.push([i, j])
          adjacency[i].push(j)
          adjacency[j].push(i)
        })
    })
    const linePos = new Float32Array(edges.length * 6)
    edges.forEach(([a, b], k) => {
      nodes[a].toArray(linePos, k * 6)
      nodes[b].toArray(linePos, k * 6 + 3)
    })
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: palette.c,
      transparent: true,
      opacity: palette.lineOpacity,
      depthWrite: false,
      blending: palette.blending,
    })
    orb.add(new THREE.LineSegments(lineGeo, lineMat))

    // ── Data packets travelling across the graph ──
    const PULSES = 34
    const pulses = Array.from({ length: PULSES }, () => {
      const from = Math.floor(Math.random() * NODE_COUNT)
      const nbrs = adjacency[from]
      return {
        from,
        to: nbrs[Math.floor(Math.random() * nbrs.length)],
        t: Math.random(),
        speed: 0.5 + Math.random() * 0.9,
      }
    })
    const pulsePos = new Float32Array(PULSES * 3)
    const pulseLife = new Float32Array(PULSES)
    const pulseGeo = new THREE.BufferGeometry()
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3))
    pulseGeo.setAttribute('aLife', new THREE.BufferAttribute(pulseLife, 1))
    const pulseMat = new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: PULSE_VERTEX,
      fragmentShader: DOT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: palette.blending,
    })
    orb.add(new THREE.Points(pulseGeo, pulseMat))
    const tmp = new THREE.Vector3()

    // ── Orbit rings + satellites ─────────────────
    const ringMats = []
    const satellites = []
    const ringDefs = [
      { r: 3.05, tiltX: 1.15, tiltZ: 0.35, speed: 0.45, color: 'a' },
      { r: 3.35, tiltX: 1.9, tiltZ: -0.55, speed: -0.3, color: 'b' },
    ]
    ringDefs.forEach((def) => {
      const pivot = new THREE.Group()
      pivot.rotation.set(def.tiltX, 0, def.tiltZ)
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(circlePoints(def.r), 3))
      const m = new THREE.LineBasicMaterial({
        color: palette[def.color],
        transparent: true,
        opacity: palette.ringOpacity,
        depthWrite: false,
        blending: palette.blending,
      })
      m.userData.key = def.color
      ringMats.push(m)
      pivot.add(new THREE.Line(g, m))

      const satGeo = new THREE.SphereGeometry(0.07, 16, 16)
      const satMat = new THREE.MeshBasicMaterial({ color: palette[def.color] })
      satMat.userData.key = def.color
      ringMats.push(satMat)
      const sat = new THREE.Mesh(satGeo, satMat)
      pivot.add(sat)
      satellites.push({ mesh: sat, def, angle: Math.random() * Math.PI * 2 })
      root.add(pivot)
    })

    // ── Interaction ──────────────────────────────
    const tilt = new THREE.Vector2()
    let energyTarget = 0
    let burst = 0 // tap / click kick, decays over time
    let lastMouse = -10
    let clock = 0
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return
      tilt.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
      lastMouse = clock
    }
    const host = el.parentElement
    const onEnter = (e) => e.pointerType === 'mouse' && (energyTarget = 1)
    const onLeave = () => (energyTarget = 0)
    const onDown = () => {
      burst = 1
      spinBoost = 6
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    host?.addEventListener('pointerenter', onEnter)
    host?.addEventListener('pointerleave', onLeave)
    host?.addEventListener('pointerdown', onDown)

    const unobserve = observeSize(el, renderer, camera)

    let spin = 0
    let spinBoost = 0
    const loop = startLoop(el, (t, dt, still) => {
      clock = t
      shared.uTime.value = t
      const ease = 1 - Math.pow(0.01, dt)
      burst *= Math.pow(0.15, dt)
      spinBoost *= Math.pow(0.2, dt)
      const target = Math.max(energyTarget, burst)
      shared.uEnergy.value += (target - shared.uEnergy.value) * ease
      const energy = shared.uEnergy.value

      // intro: nodes fly in from a scattered cloud and lock into the sphere,
      // then the links, rings and data packets fade in
      const assemble = still ? 2 : Math.min(t / 1.6, 2)
      shared.uAssemble.value = assemble
      const linkVis = still ? 1 : easeOutCubic((t - 1.1) / 0.9)
      const pulseVis = still ? 1 : easeOutCubic((t - 1.6) / 0.8)
      shared.uPulseVis.value = pulseVis
      lineMat.opacity = pal.lineOpacity * linkVis * (1 + energy * 0.6)
      ringMats.forEach((m) => {
        if (m.isLineBasicMaterial) m.opacity = pal.ringOpacity * linkVis
        else m.visible = linkVis > 0.05
      })
      root.scale.setScalar(0.92 + 0.08 * easeOutCubic(t / 1.6) + energy * 0.05 + burst * 0.06)

      // no mouse (phones) → gentle automatic sway so the orb never looks static
      if (t - lastMouse > 2.5) tilt.set(Math.sin(t * 0.4) * 0.45, Math.cos(t * 0.33) * 0.35)

      spin += dt * (0.18 + energy * 0.5 + spinBoost)
      orb.rotation.y = spin
      orb.rotation.z = Math.sin(t * 0.2) * 0.1
      root.rotation.x += (tilt.y * 0.35 - root.rotation.x) * ease * 0.5
      root.rotation.y += (tilt.x * 0.5 - root.rotation.y) * ease * 0.5

      // packets
      pulses.forEach((p, k) => {
        p.t += dt * p.speed * (1 + energy * 1.6)
        if (p.t >= 1) {
          const nbrs = adjacency[p.to]
          p.from = p.to
          p.to = nbrs[Math.floor(Math.random() * nbrs.length)]
          p.t = 0
        }
        tmp.lerpVectors(nodes[p.from], nodes[p.to], p.t).toArray(pulsePos, k * 3)
        pulseLife[k] = p.t
      })
      pulseGeo.attributes.position.needsUpdate = true
      pulseGeo.attributes.aLife.needsUpdate = true

      satellites.forEach((s) => {
        s.angle += dt * s.def.speed * (1 + energy * 1.5)
        s.mesh.position.set(Math.cos(s.angle) * s.def.r, 0, Math.sin(s.angle) * s.def.r)
      })

      renderer.render(scene, camera)
    })

    apiRef.current = {
      shared,
      lineMat,
      ringMats,
      blended: [nodeMat, pulseMat, lineMat, ...ringMats.filter((m) => m.isLineBasicMaterial)],
      renderOnce: loop.renderOnce,
      setPalette: (p) => (pal = p),
    }

    return () => {
      loop.stop()
      unobserve()
      window.removeEventListener('pointermove', onMove)
      host?.removeEventListener('pointerenter', onEnter)
      host?.removeEventListener('pointerleave', onLeave)
      host?.removeEventListener('pointerdown', onDown)
      disposeScene(scene)
      renderer.dispose()
      renderer.domElement.remove()
      apiRef.current = null
    }
  }, [])

  useEffect(() => {
    const api = apiRef.current
    if (!api) return
    const p = SCENE_THEMES[theme] || SCENE_THEMES.dark
    api.shared.uColorA.value.copy(p.a)
    api.shared.uColorB.value.copy(p.b)
    api.shared.uColorP.value.copy(p.pulse)
    api.shared.uAlpha.value = p.alpha
    api.setPalette(p)
    api.lineMat.color.copy(p.c)
    api.lineMat.opacity = p.lineOpacity
    api.ringMats.forEach((m) => {
      m.color.copy(p[m.userData.key])
      if (m.isLineBasicMaterial) m.opacity = p.ringOpacity
    })
    api.blended.forEach((m) => {
      m.blending = p.blending
      m.needsUpdate = true
    })
    api.renderOnce()
  }, [theme])

  return <div ref={mountRef} className="hero-orb-canvas" aria-hidden="true" />
}
