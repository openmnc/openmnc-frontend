// Interlocked-rings particle sculpture, written against three.js directly (no React layer)
// so the hero adds as little JavaScript as possible. It is loaded only after the page is idle.
//
// Behaviour
//  - particles gather from a scatter into two linked rings on load
//  - the pointer pushes nearby particles apart; they drift back when it leaves
//  - rendering pauses when the hero is off screen or the tab is hidden

import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, NormalBlending, Matrix3, Euler, Matrix4, Vector2, Color,
} from 'three'

const VERT = /* glsl */ `
attribute float aRand;
attribute float aShade;
uniform float uTime;
uniform float uAssemble;
uniform float uHover;
uniform vec2 uPointer;
uniform mat3 uRot;
uniform float uSize;
varying float vShade;
varying float vGlow;

void main() {
  vec3 target = uRot * position;
  // Gather from a scatter on load
  float k = 1.0 - pow(1.0 - clamp(uAssemble * 1.15 - aRand * 0.15, 0.0, 1.0), 3.0);
  vec3 scatter = normalize(position + 0.001) * (3.2 + aRand * 3.0) + vec3(0.0, 0.0, aRand * 2.0);
  vec3 p = mix(scatter, target, k);

  // Soft breathing
  p += normalize(target + 0.001) * sin(uTime * 0.9 + aRand * 6.2831) * 0.025;

  // Pointer pushes particles apart, strongest at the centre of the touch
  vec2 d = p.xy - uPointer;
  float dist = length(d);
  float push = smoothstep(1.55, 0.0, dist) * uHover;
  vec2 dir = d / max(dist, 0.001);
  vec2 swirl = vec2(-dir.y, dir.x);
  p.xy += (dir * 1.25 + swirl * (aRand - 0.5) * 1.4) * push * (0.55 + aRand);
  p.z += (aRand - 0.5) * 2.2 * push;

  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.75 + aRand * 0.6 + push * 0.8) / -mv.z;
  vShade = aShade;
  vGlow = push;
}`

const FRAG = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
varying float vShade;
varying float vGlow;
void main() {
  float r = length(gl_PointCoord - vec2(0.5));
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.05, r);
  vec3 c = mix(uColorA, uColorB, vShade);
  c += vGlow * 0.35;
  gl_FragColor = vec4(c, a * (0.55 + vShade * 0.35));
}`

function buildRings(count) {
  const positions = new Float32Array(count * 3)
  const rand = new Float32Array(count)
  const shade = new Float32Array(count)
  const R = 1.45 // ring radius
  const r = 0.4 // tube radius
  const half = Math.floor(count / 2)
  for (let i = 0; i < count; i++) {
    const second = i >= half
    const u = Math.random() * Math.PI * 2
    const v = Math.random() * Math.PI * 2
    const ring = R + r * Math.cos(v)
    if (!second) {
      // ring A lies flat in the XY plane, centred left of the origin
      positions[i * 3] = ring * Math.cos(u) - 0.7
      positions[i * 3 + 1] = ring * Math.sin(u)
      positions[i * 3 + 2] = r * Math.sin(v)
    } else {
      // ring B lies in the XZ plane, centred right of the origin, so the two link through each other
      positions[i * 3] = ring * Math.cos(u) + 0.7
      positions[i * 3 + 1] = r * Math.sin(v)
      positions[i * 3 + 2] = ring * Math.sin(u)
    }
    rand[i] = Math.random()
    shade[i] = second ? 0.8 : 0.1
  }
  return { positions, rand, shade }
}

export function mountHeroScene(container, { particles = 9000, dprCap = 1.5 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'hero-canvas'
  container.appendChild(canvas)

  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' })
  } catch (error) {
    canvas.remove()
    return null
  }
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(40, 1, 0.1, 50)
  camera.position.set(0, 0, 7.4)

  const { positions, rand, shade } = buildRings(particles)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aRand', new BufferAttribute(rand, 1))
  geometry.setAttribute('aShade', new BufferAttribute(shade, 1))

  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uHover: { value: 0 },
      uPointer: { value: new Vector2(9, 9) },
      uRot: { value: new Matrix3() },
      uSize: { value: 34 },
      uColorA: { value: new Color('#e6cf9f') },
      uColorB: { value: new Color('#bfd6ff') },
    },
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  scene.add(points)

  // Light theme: additive glow disappears on paper, so the rings switch to normal
  // blending with deeper sand and ink-blue. Dark keeps the original look exactly.
  const applyTheme = () => {
    const light = document.documentElement.dataset.theme === 'light'
    material.blending = light ? NormalBlending : AdditiveBlending
    material.uniforms.uColorA.value.set(light ? '#8a5d2a' : '#e6cf9f')
    material.uniforms.uColorB.value.set(light ? '#2f4f8f' : '#bfd6ff')
    material.needsUpdate = true
  }
  applyTheme()
  window.addEventListener('omc-theme', applyTheme)

  const euler = new Euler(0.35, 0, 0.12)
  const m4 = new Matrix4()
  const pointer = { x: 9, y: 9, active: false }
  const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
  let halfW = halfH
  let width = 0
  let height = 0
  let hover = 0
  let assemble = 0
  let last = performance.now()
  let raf = 0
  let visible = true
  let disposed = false

  const resize = () => {
    const rect = container.getBoundingClientRect()
    width = Math.max(1, Math.round(rect.width))
    height = Math.max(1, Math.round(rect.height))
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    halfW = halfH * camera.aspect
    material.uniforms.uSize.value = Math.min(width, height) * 0.068 * Math.min(window.devicePixelRatio || 1, dprCap)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(container)

  const setPointer = (e) => {
    const rect = canvas.getBoundingClientRect()
    pointer.x = (((e.clientX - rect.left) / rect.width) * 2 - 1) * halfW
    pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1) * halfH
    pointer.active = true
  }
  const clearPointer = () => { pointer.active = false }
  container.addEventListener('pointermove', setPointer, { passive: true })
  container.addEventListener('pointerdown', setPointer, { passive: true })
  container.addEventListener('pointerleave', clearPointer)
  container.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') clearPointer() })

  const frame = (now) => {
    if (disposed) return
    raf = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    assemble = Math.min(1, assemble + dt / 1.8)
    hover += ((pointer.active ? 1 : 0) - hover) * Math.min(1, dt * (pointer.active ? 9 : 2.2))

    euler.y += dt * 0.22
    euler.x = 0.35 + Math.sin(now * 0.0003) * 0.08
    m4.makeRotationFromEuler(euler)
    material.uniforms.uRot.value.setFromMatrix4(m4)
    material.uniforms.uTime.value = now * 0.001
    material.uniforms.uAssemble.value = assemble
    material.uniforms.uHover.value = hover
    material.uniforms.uPointer.value.set(pointer.x, pointer.y)

    renderer.render(scene, camera)
    if (visible && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (!raf && !disposed && visible && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start() }, { threshold: 0.01 })
  io.observe(container)
  const onVisibility = () => start()
  document.addEventListener('visibilitychange', onVisibility)
  start()

  return {
    pause() { visible = false; if (raf) { cancelAnimationFrame(raf); raf = 0 } },
    resume() { visible = true; start() },
    dispose() {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('omc-theme', applyTheme)
      container.removeEventListener('pointermove', setPointer)
      container.removeEventListener('pointerdown', setPointer)
      container.removeEventListener('pointerleave', clearPointer)
      geometry.dispose(); material.dispose(); renderer.dispose()
      canvas.remove()
    },
  }
}
