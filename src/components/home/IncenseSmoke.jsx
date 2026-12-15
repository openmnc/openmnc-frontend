import { useEffect, useRef } from 'react'

/*
 * Incense smoke: a few thin wisps rise from points along the bottom edge,
 * thicken and curl as they climb, then fade. Drawn on one 2D canvas.
 *
 * Kept cheap on purpose:
 *  - starts only after the page is idle, so text and the LCP paint first;
 *  - stops when the section is off screen or the tab is hidden;
 *  - draws one still frame for visitors who prefer reduced motion;
 *  - pointer movement nearby pushes the smoke a little, like breath.
 */

// Small value-noise field, smooth enough for curling smoke.
function makeNoise(seed = 7) {
  const p = new Uint8Array(512)
  let s = seed
  for (let i = 0; i < 256; i++) p[i] = i
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647
    const j = s % (i + 1)
    const t = p[i]; p[i] = p[j]; p[j] = t
  }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i]
  const fade = (t) => t * t * (3 - 2 * t)
  const val = (x, y) => p[(p[x & 255] + y) & 511] / 255
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y)
    const xf = x - xi, yf = y - yi
    const u = fade(xf), v = fade(yf)
    const a = val(xi, yi), b = val(xi + 1, yi), c = val(xi, yi + 1), d = val(xi + 1, yi + 1)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
}

function readColour(el) {
  const v = getComputedStyle(el).getPropertyValue('--smoke-rgb').trim()
  return v || '230 207 159'
}

export default function IncenseSmoke({ sources = '0.18,0.5,0.82', intensity = 1, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || typeof window === 'undefined') return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.matchMedia('(max-width: 767px)').matches
    const noise = makeNoise(11)
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5)
    const POINTS = small ? 70 : 110 // points per wisp

    let w = 0, h = 0
    let rgb = readColour(canvas)
    let raf = 0, running = false, visible = true, last = 0, t = 0
    const pointer = { x: -9999, y: -9999, vx: 0 }

    // Each source holds one wisp: a list of points, newest at the bottom.
    const wisps = String(sources).split(',').map(Number).map((sx, i) => ({ sx, phase: i * 1.7, pts: [], acc: 0 }))

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = Math.max(1, r.width); h = Math.max(1, r.height)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const step = (dt) => {
      t += dt
      const rise = h / 9 // px per second
      for (const wisp of wisps) {
        // Emit a new point at the stick's tip at a steady rate.
        wisp.acc += dt
        const every = 0.085
        while (wisp.acc > every) {
          wisp.acc -= every
          const sway = Math.sin(t * 0.6 + wisp.phase) * 3
          wisp.pts.push({ x: wisp.sx * w + sway, y: h + 4, vx: 0, age: 0 })
          if (wisp.pts.length > POINTS) wisp.pts.shift()
        }
        for (const p of wisp.pts) {
          p.age += dt
          const life = Math.min(p.age / 9, 1) // 0 at the tip, 1 near the top
          // Curl: a slow noise field steers sideways, more strongly as the smoke climbs.
          const n = noise(p.x * 0.006 + wisp.phase, p.y * 0.005 - t * 0.18)
          const angle = (n - 0.5) * Math.PI * 2.4
          p.vx += Math.sin(angle) * 26 * life * life * dt
          // The pointer acts like a breath of air.
          const dx = p.x - pointer.x, dy = p.y - pointer.y
          const d2 = dx * dx + dy * dy
          if (d2 < 22000) p.vx += pointer.vx * 0.9 * (1 - d2 / 22000) * dt
          p.vx *= 0.985
          p.x += p.vx * dt
          p.y -= rise * (1 - life * 0.35) * dt
        }
      }
      pointer.vx *= 0.9
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      for (const wisp of wisps) {
        const pts = wisp.pts
        if (pts.length < 3) continue
        // Draw in short runs so opacity and width can change along the wisp.
        for (let i = pts.length - 1; i > 1; i -= 3) {
          const a = pts[i], b = pts[Math.max(i - 3, 0)]
          const life = Math.min(a.age / 9, 1)
          const fadeIn = Math.min(a.age / 0.6, 1)
          const alpha = fadeIn * (1 - life) ** 1.4 * 0.55 * intensity
          if (alpha < 0.004) continue
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          for (let k = i - 1; k >= Math.max(i - 3, 0) + 1; k--) {
            const m = pts[k], nx = pts[k - 1]
            ctx.quadraticCurveTo(m.x, m.y, (m.x + nx.x) / 2, (m.y + nx.y) / 2)
          }
          ctx.lineTo(b.x, b.y)
          // A soft halo, then the fine thread.
          ctx.strokeStyle = `rgb(${rgb} / ${alpha * 0.16})`
          ctx.lineWidth = 2 + life * 22
          ctx.stroke()
          ctx.strokeStyle = `rgb(${rgb} / ${alpha * 0.32})`
          ctx.lineWidth = 1 + life * 8
          ctx.stroke()
          ctx.strokeStyle = `rgb(${rgb} / ${alpha})`
          ctx.lineWidth = 0.7 + life * 1.4
          ctx.stroke()
        }
      }
    }

    const loop = (now) => {
      if (!running) return
      const dt = Math.min((now - (last || now)) / 1000, 0.05)
      last = now
      step(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduce || !visible || document.hidden) return
      running = true; last = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => { running = false; cancelAnimationFrame(raf) }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      const x = e.clientX - r.left, y = e.clientY - r.top
      if (pointer.x > -9000) pointer.vx += (x - pointer.x) * 2.2
      pointer.x = x; pointer.y = y
    }
    const onVisibility = () => (document.hidden ? stop() : start())

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start(); else stop()
    })
    const ro = new ResizeObserver(() => { resize(); if (!running) draw() })
    const mo = new MutationObserver(() => { rgb = readColour(canvas); if (!running) draw() })

    let idleHandle
    const boot = () => {
      resize()
      // Fill the frame so the smoke is already standing when it appears.
      for (let i = 0; i < 260; i++) step(1 / 30)
      draw()
      canvas.classList.add('is-ready')
      io.observe(canvas)
      ro.observe(canvas)
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
      document.addEventListener('visibilitychange', onVisibility)
      if (!reduce) window.addEventListener('pointermove', onMove, { passive: true })
      start()
    }
    const idle = 'requestIdleCallback' in window
    idleHandle = idle ? window.requestIdleCallback(boot, { timeout: 1800 }) : window.setTimeout(boot, 600)

    return () => {
      if (idle) window.cancelIdleCallback(idleHandle); else window.clearTimeout(idleHandle)
      stop()
      io.disconnect(); ro.disconnect(); mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onMove)
    }
  }, [sources, intensity])

  return <canvas ref={ref} className={`incense-smoke ${className}`} aria-hidden="true" />
}
