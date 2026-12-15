// Lightweight 2D particle field used across the site (inner page heroes, 404, admin).
// It shares the homepage hero's behaviour without loading three.js:
//  - particles gather from a scatter into a shape on load
//  - the pointer pushes nearby particles apart with a slight swirl, and they spring back
//  - a click or tap sends a ripple through the field
//  - rendering pauses when the field is off screen or the tab is hidden
// The canvas is decorative (aria-hidden) and never covers or replaces page text.

const TAU = Math.PI * 2

const PALETTES = {
  dark: { a: [230, 207, 159], b: [191, 214, 255], line: [230, 207, 159], blend: 'lighter', alpha: 0.78 },
  light: { a: [138, 99, 40], b: [56, 88, 150], line: [138, 99, 40], blend: 'source-over', alpha: 0.72 },
}

function rand(seed) {
  // Small deterministic PRNG so a page looks the same on every visit.
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Every shape returns points in a unit space (-1..1) with an optional z for depth, and a shade 0..1.
const SHAPES = {
  globe(n, r) {
    const pts = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2
      const rad = Math.sqrt(1 - y * y)
      const th = golden * i
      // Slight jitter keeps it organic, not a perfect lattice.
      const j = 1 + (r() - 0.5) * 0.04
      pts.push({ x: Math.cos(th) * rad * j, y: y * j, z: Math.sin(th) * rad * j, s: r() < 0.18 ? 1 : 0.15 })
    }
    return pts
  },
  rings(n, r) {
    const pts = []
    const half = n >> 1
    for (let i = 0; i < n; i++) {
      const u = r() * TAU
      const v = r() * TAU
      const ring = 0.72 + 0.16 * Math.cos(v)
      if (i < half) pts.push({ x: ring * Math.cos(u) - 0.36, y: ring * Math.sin(u), z: 0.16 * Math.sin(v), s: 0.1 })
      else pts.push({ x: ring * Math.cos(u) + 0.36, y: 0.16 * Math.sin(v), z: ring * Math.sin(u), s: 0.85 })
    }
    return pts
  },
  helix(n, r) {
    const pts = []
    for (let i = 0; i < n; i++) {
      const t = r()
      const strand = i % 3
      const a = t * TAU * 2.4
      const y = t * 2 - 1
      if (strand === 2) {
        // rungs between the two strands
        const k = r() * 2 - 1
        pts.push({ x: Math.cos(a) * 0.5 * k, y, z: Math.sin(a) * 0.5 * k, s: 0.5 })
      } else {
        const off = strand ? Math.PI : 0
        const jit = (r() - 0.5) * 0.06
        pts.push({ x: Math.cos(a + off) * (0.5 + jit), y, z: Math.sin(a + off) * (0.5 + jit), s: strand ? 0.85 : 0.1 })
      }
    }
    return pts
  },
  lattice(n, r) {
    const pts = []
    const side = Math.max(4, Math.round(Math.cbrt(n / 3)))
    // particles sit along the edges of a cube lattice, which reads as "structure"
    for (let i = 0; i < n; i++) {
      const axis = i % 3
      const a = (Math.floor(r() * (side + 1)) / side) * 2 - 1
      const b = (Math.floor(r() * (side + 1)) / side) * 2 - 1
      const t = r() * 2 - 1
      const p = axis === 0 ? { x: t, y: a, z: b } : axis === 1 ? { x: a, y: t, z: b } : { x: a, y: b, z: t }
      pts.push({ x: p.x * 0.62, y: p.y * 0.62, z: p.z * 0.62, s: axis === 2 ? 0.85 : 0.15 })
    }
    return pts
  },
  wave(n, r) {
    const pts = []
    const cols = Math.round(Math.sqrt(n * 2.2))
    const rows = Math.max(6, Math.round(n / cols))
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        pts.push({ x: (j / (cols - 1)) * 2 - 1, y: 0, z: (i / (rows - 1)) * 2 - 1, s: r() < 0.15 ? 0.9 : 0.15, wave: true })
      }
    }
    return pts
  },
  constellation(n, r) {
    const pts = []
    for (let i = 0; i < n; i++) {
      pts.push({ x: r() * 2 - 1, y: r() * 2 - 1, z: r() * 2 - 1, s: r() < 0.2 ? 0.9 : 0.15, drift: true })
    }
    return pts
  },
}

function textPoints(text, n, r) {
  const c = document.createElement('canvas')
  const w = 420
  const h = 200
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  g.fillStyle = '#000'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `600 ${text.length > 4 ? 104 : 184}px Newsreader, Georgia, serif`
  g.fillText(text, w / 2, h / 2 + 6)
  const data = g.getImageData(0, 0, w, h).data
  const filled = []
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 128) filled.push([x, y])
    }
  }
  const pts = []
  if (!filled.length) return SHAPES.constellation(n, r)
  for (let i = 0; i < n; i++) {
    const [x, y] = filled[Math.floor(r() * filled.length)]
    pts.push({ x: (x / w) * 2 - 1, y: ((y / h) * 2 - 1) * (h / w), z: (r() - 0.5) * 0.08, s: r() < 0.3 ? 0.85 : 0.12 })
  }
  return pts
}

function currentTheme() {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function canAnimate() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (navigator.connection?.saveData) return false
  return true
}

export function mountParticleField(host, options = {}) {
  const {
    shape = 'globe',
    text = '',
    anchor = 'right', // right | center | full
    density = 1,
    opacity = 1,
    seed = 7,
    theme: forcedTheme,
    pointerTarget = host,
    spin = 1,
  } = options

  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'omc-particles'
  host.appendChild(canvas)
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) { canvas.remove(); return null }

  const animated = canAnimate()
  const lowPower = (navigator.hardwareConcurrency || 4) < 4 || (navigator.deviceMemory || 4) < 4
  let theme = forcedTheme || currentTheme()
  let palette = PALETTES[theme]

  const r = rand(seed)
  let width = 0
  let height = 0
  let dpr = 1
  let cx = 0
  let cy = 0
  let scale = 1
  let small = false
  let parts = []
  let shapeCount = 0

  const build = () => {
    small = width < 768
    const areaFactor = Math.min(1.25, Math.max(0.45, (width * height) / (1280 * 720)))
    let n = Math.round((shape === 'wave' ? 1500 : 1300) * areaFactor * density * (lowPower ? 0.55 : 1) * (small ? 0.62 : 1))
    n = Math.max(260, Math.min(n, 2200))
    // Glyphs need a dense, size-independent count or the letters read as noise.
    if (shape === 'text') n = Math.round(1700 * density * (lowPower ? 0.6 : 1))
    if (n === shapeCount && parts.length) return
    shapeCount = n
    const pr = rand(seed)
    const base = shape === 'text' ? textPoints(text || 'OPEN MNC', n, pr) : (SHAPES[shape] || SHAPES.globe)(n, pr)
    const old = parts
    parts = base.map((p, i) => {
      const prev = old[i]
      return {
        hx: p.x, hy: p.y, hz: p.z, s: p.s, wave: p.wave, drift: p.drift,
        // start scattered across the canvas, or keep the previous position on a resize
        x: prev ? prev.x : r() * width,
        y: prev ? prev.y : r() * height,
        vx: 0, vy: 0,
        rnd: pr(),
        sx: 0, sy: 0, depth: 0,
      }
    })
  }

  const layout = () => {
    const rect = host.getBoundingClientRect()
    width = Math.max(1, Math.round(rect.width))
    height = Math.max(1, Math.round(rect.height))
    dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const narrow = width < 900
    // Leave room for the fixed header so shapes never sit under the navigation bar.
    const top = Math.min(84, height * 0.18)
    if (anchor === 'center') {
      cx = width / 2
      cy = height / 2
      scale = shape === 'text'
        ? Math.min(width * 0.47, height * 0.95, 440)
        : Math.min(width * (narrow ? 0.42 : 0.34), height * 0.42, 340)
    } else if (narrow && anchor !== 'full') {
      // Phones and tablets: the shape becomes a corner ornament, half off the edge, so text stays clean.
      cx = width * 0.92
      cy = top + Math.min(height * 0.16, 150)
      scale = Math.min(width * 0.34, 190)
    } else if (anchor === 'edge') {
      // Centered headlines: the shape sits at the right edge so it frames the text instead of covering it.
      cx = width * 0.9
      cy = top + Math.min((height - top) * 0.5, 400)
      scale = Math.min(width * 0.2, (height - top) * 0.42, 320)
    } else if (anchor === 'full') {
      cx = width / 2
      cy = height / 2
      scale = Math.max(width, height) * 0.6
    } else {
      cx = width * 0.74
      cy = top + Math.min((height - top) * 0.5, 400)
      scale = Math.min(width * 0.2, (height - top) * 0.4, 300)
    }
    build()
  }

  const pointer = { x: -9999, y: -9999, active: false, strength: 0 }
  const waves = []
  let rotY = 0
  let rotX = 0.32
  let assemble = animated ? 0 : 1
  let last = performance.now()
  let raf = 0
  let visible = true
  let disposed = false
  let time = 0

  const project = (p, t) => {
    let x = p.hx
    let y = p.hy
    let z = p.hz
    if (p.wave) {
      y = Math.sin(x * 3.2 + t * 0.9) * 0.12 + Math.cos(z * 2.6 + t * 0.6) * 0.1
      const cosA = Math.cos(0.9)
      const sinA = Math.sin(0.9)
      const yy = y * cosA - z * sinA
      const zz = y * sinA + z * cosA
      y = yy + 0.15
      z = zz
      x *= 1.35
    } else if (p.drift) {
      x += Math.sin(t * 0.21 + p.rnd * 40) * 0.05
      y += Math.cos(t * 0.17 + p.rnd * 30) * 0.05
      if (anchor === 'full') { z *= 0.3 }
    }
    if (!p.wave && shape !== 'text') {
      const cy1 = Math.cos(rotY)
      const sy1 = Math.sin(rotY)
      const x1 = x * cy1 + z * sy1
      const z1 = -x * sy1 + z * cy1
      const cx1 = Math.cos(rotX)
      const sx1 = Math.sin(rotX)
      const y1 = y * cx1 - z1 * sx1
      const z2 = y * sx1 + z1 * cx1
      x = x1
      y = y1
      z = z2
    }
    // soft breathing
    const breathe = 1 + Math.sin(t * 0.9 + p.rnd * TAU) * 0.012
    const persp = 2.6 / (2.6 + z)
    p.sx = cx + x * scale * persp * breathe
    p.sy = cy + y * scale * persp * breathe
    p.depth = persp
  }

  const frame = (now) => {
    if (disposed) return
    raf = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt
    step(dt)
    draw()
    if (animated && visible && !document.hidden) raf = requestAnimationFrame(frame)
  }

  const step = (dt) => {
    assemble = Math.min(1, assemble + dt / 1.7)
    rotY += dt * 0.18 * spin
    rotX = 0.32 + Math.sin(time * 0.3) * 0.08
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * (pointer.active ? 8 : 2.4))
    const radius = small ? 90 : 130
    const r2 = radius * radius
    for (let w = waves.length - 1; w >= 0; w--) {
      waves[w].r += dt * 520
      waves[w].life -= dt * 0.9
      if (waves[w].life <= 0) waves.splice(w, 1)
    }
    const k = assemble < 1 ? 0.035 + assemble * 0.05 : 0.085
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]
      project(p, time)
      // gather from the scatter with a staggered ease
      const kk = k * (0.6 + p.rnd * 0.8)
      p.vx += (p.sx - p.x) * kk
      p.vy += (p.sy - p.y) * kk
      if (pointer.strength > 0.01) {
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < r2) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / radius) ** 2 * pointer.strength * (4.2 + p.rnd * 3)
          const nx = dx / d
          const ny = dy / d
          p.vx += (nx * 1.0 + -ny * (p.rnd - 0.5) * 1.6) * f
          p.vy += (ny * 1.0 + nx * (p.rnd - 0.5) * 1.6) * f
        }
      }
      for (let w = 0; w < waves.length; w++) {
        const wv = waves[w]
        const dx = p.x - wv.x
        const dy = p.y - wv.y
        const d = Math.sqrt(dx * dx + dy * dy) || 1
        const band = Math.abs(d - wv.r)
        if (band < 34) {
          const f = (1 - band / 34) * wv.life * 5.5
          p.vx += (dx / d) * f
          p.vy += (dy / d) * f
        }
      }
      p.vx *= 0.82
      p.vy *= 0.82
      p.x += p.vx
      p.y += p.vy
    }
  }

  const draw = () => {
    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = palette.blend
    const { a, b } = palette
    const base = palette.alpha * opacity
    const size = small ? 1.5 : 1.8
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]
      const s = p.s
      const cr = Math.round(a[0] + (b[0] - a[0]) * s)
      const cg = Math.round(a[1] + (b[1] - a[1]) * s)
      const cb = Math.round(a[2] + (b[2] - a[2]) * s)
      const disturbed = Math.min(1, Math.hypot(p.x - p.sx, p.y - p.sy) / 60)
      const alpha = Math.min(1, base * (0.35 + p.depth * 0.55) * (0.7 + disturbed * 0.6))
      const sz = size * (0.6 + p.depth * 0.55 + p.rnd * 0.5 + disturbed * 0.6)
      ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`
      if (sz < 1.6) {
        ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz)
      } else {
        ctx.beginPath()
        ctx.arc(p.x, p.y, sz / 2, 0, TAU)
        ctx.fill()
      }
    }
    // Thin threads between particles right under the pointer, for a "connected" feel
    if (pointer.strength > 0.05 && !small) {
      const near = []
      const lim = 150 * 150
      for (let i = 0; i < parts.length && near.length < 42; i += 3) {
        const p = parts[i]
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        if (dx * dx + dy * dy < lim) near.push(p)
      }
      const [lr, lg, lb] = palette.line
      ctx.lineWidth = 0.6
      for (let i = 0; i < near.length; i++) {
        for (let j = i + 1; j < near.length; j++) {
          const dx = near[i].x - near[j].x
          const dy = near[i].y - near[j].y
          const d2 = dx * dx + dy * dy
          if (d2 < 2600) {
            ctx.strokeStyle = `rgba(${lr},${lg},${lb},${((1 - d2 / 2600) * 0.32 * pointer.strength * opacity).toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(near[i].x, near[i].y)
            ctx.lineTo(near[j].x, near[j].y)
            ctx.stroke()
          }
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  const renderStill = () => {
    // Reduced motion: draw the assembled shape once, no animation.
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]
      project(p, 0)
      p.x = p.sx
      p.y = p.sy
    }
    draw()
  }

  layout()

  const toLocal = (e) => {
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }
  const onMove = (e) => {
    const p = toLocal(e)
    pointer.x = p.x
    pointer.y = p.y
    pointer.active = true
    start()
  }
  const onLeave = () => { pointer.active = false }
  const onDown = (e) => {
    const p = toLocal(e)
    waves.push({ x: p.x, y: p.y, r: 0, life: 1 })
    if (waves.length > 4) waves.shift()
    if (e.pointerType !== 'mouse') { pointer.x = p.x; pointer.y = p.y; pointer.active = true }
    start()
  }
  const onUp = (e) => { if (e.pointerType !== 'mouse') pointer.active = false }

  const ro = new ResizeObserver(() => {
    layout()
    if (!animated) renderStill()
  })
  ro.observe(host)

  const start = () => {
    if (!animated) return
    if (!raf && !disposed && visible && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  let io
  if (animated) {
    pointerTarget.addEventListener('pointermove', onMove, { passive: true })
    pointerTarget.addEventListener('pointerdown', onDown, { passive: true })
    pointerTarget.addEventListener('pointerleave', onLeave)
    pointerTarget.addEventListener('pointerup', onUp)
    pointerTarget.addEventListener('pointercancel', onUp)
    io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start() }, { threshold: 0.01 })
    io.observe(host)
    document.addEventListener('visibilitychange', start)
    start()
  } else {
    renderStill()
  }

  const onTheme = () => {
    if (forcedTheme) return
    theme = currentTheme()
    palette = PALETTES[theme]
    if (!animated) renderStill()
  }
  window.addEventListener('omc-theme', onTheme)

  return {
    canvas,
    pause() { visible = false; if (raf) { cancelAnimationFrame(raf); raf = 0 } },
    resume() { visible = true; start() },
    ripple(x, y) { waves.push({ x, y, r: 0, life: 1 }); start() },
    setTheme(next) {
      theme = next === 'light' ? 'light' : 'dark'
      palette = PALETTES[theme]
      if (!animated) renderStill()
    },
    dispose() {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      document.removeEventListener('visibilitychange', start)
      window.removeEventListener('omc-theme', onTheme)
      pointerTarget.removeEventListener('pointermove', onMove)
      pointerTarget.removeEventListener('pointerdown', onDown)
      pointerTarget.removeEventListener('pointerleave', onLeave)
      pointerTarget.removeEventListener('pointerup', onUp)
      pointerTarget.removeEventListener('pointercancel', onUp)
      canvas.remove()
    },
  }
}
