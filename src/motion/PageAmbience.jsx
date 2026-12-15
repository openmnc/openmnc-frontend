import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Adds an interactive particle field behind the first section of every inner page,
// so each page shares the homepage's "particles scatter and ripple under the cursor" feel.
// The field is decorative only: it is appended after the page renders, never changes
// layout or text, and the engine is loaded on idle so it does not slow the first paint.

const ROUTE_SHAPES = [
  [/^\/about/, { shape: 'globe', seed: 11 }],
  [/^\/contact/, { shape: 'rings', seed: 5 }],
  [/^\/careers\/track/, { shape: 'wave', anchor: 'full', seed: 4, density: 0.8 }],
  [/^\/careers/, { shape: 'helix', seed: 21 }],
  [/^\/(career-guidance|industrial-training|training)/, { shape: 'helix', seed: 33 }],
  [/^\/inhouse-products/, { shape: 'lattice', seed: 8 }],
  [/^\/blog\/.+/, { shape: 'constellation', anchor: 'full', seed: 3, density: 0.45, opacity: 0.55 }],
  [/^\/blog/, { shape: 'wave', anchor: 'full', seed: 9, density: 0.75, opacity: 0.8 }],
  [/^\/(privacy-policy|terms|refund-policy)/, { shape: 'constellation', anchor: 'full', seed: 2, density: 0.3, opacity: 0.34 }],
  [/^\/(services|solutions)/, { shape: 'lattice', seed: 14 }],
]

function configFor(pathname) {
  for (const [re, cfg] of ROUTE_SHAPES) if (re.test(pathname)) return cfg
  return { shape: 'constellation', anchor: 'full', seed: 1, density: 0.5, opacity: 0.6 }
}

function findHero(main) {
  const candidates = main.querySelectorAll('section, header')
  for (const el of candidates) {
    if (el.closest('.omc-no-ambience')) continue
    const rect = el.getBoundingClientRect()
    if (rect.height >= 260 && rect.width >= 300) return el
  }
  // Pages built as one article (legal pages) still get a quiet field.
  const article = main.querySelector(':scope > article')
  if (article && !article.closest('.omc-no-ambience')) return article
  return null
}

const idle = (cb) => {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(cb, { timeout: 1200 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(cb, 250)
  return () => window.clearTimeout(id)
}

export default function PageAmbience() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname === '/') return undefined
    const main = document.getElementById('main-content')
    if (!main) return undefined

    let field = null
    let layer = null
    let host = null
    let cancelled = false
    let tries = 0
    let observer = null

    const attach = async () => {
      if (cancelled || field) return
      const hero = findHero(main)
      if (!hero) return
      observer?.disconnect()
      const cfg = configFor(pathname)
      // A section that already draws its own 3D art gets a quieter, full-bleed field.
      const hasArt = !!hero.querySelector('canvas, .sg-visual, .sg-art, figure svg, [class*="-stage"], [class*="hero-visual"]')
      let options = hasArt ? { shape: 'constellation', anchor: 'full', seed: cfg.seed, density: 0.35, opacity: 0.5 } : cfg
      // A centered headline gets the shape framed at the edge, never behind the words.
      const h1 = hero.querySelector('h1')
      if (!hasArt && h1 && !options.anchor) {
        const hr = hero.getBoundingClientRect()
        const tr = h1.getBoundingClientRect()
        const centered = getComputedStyle(h1).textAlign === 'center'
          || (Math.abs((tr.left + tr.width / 2) - (hr.left + hr.width / 2)) < hr.width * 0.08 && tr.width < hr.width * 0.85)
        if (centered) options = { ...options, anchor: 'edge' }
      }
      const mod = await import('./particleField.js')
      if (cancelled || !hero.isConnected) return
      host = hero
      layer = document.createElement('div')
      layer.className = 'omc-ambience'
      layer.setAttribute('aria-hidden', 'true')
      host.classList.add('omc-ambience-host')
      host.prepend(layer)
      field = mod.mountParticleField(layer, { ...options, pointerTarget: host })
      requestAnimationFrame(() => layer?.classList.add('is-ready'))
    }

    const cancelIdle = idle(() => {
      attach()
      if (!field) {
        // The page is code-split, so wait for its content to arrive.
        observer = new MutationObserver(() => {
          if (++tries > 60) { observer.disconnect(); return }
          attach()
        })
        observer.observe(main, { childList: true, subtree: true })
      }
    })

    return () => {
      cancelled = true
      cancelIdle()
      observer?.disconnect()
      field?.dispose()
      layer?.remove()
      host?.classList.remove('omc-ambience-host')
    }
  }, [pathname])

  return null
}
