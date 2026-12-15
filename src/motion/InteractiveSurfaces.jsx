import { useEffect } from 'react'

// One delegated listener gives every card a cursor spotlight with a lit edge,
// pulls primary buttons a few pixels toward the cursor, and adds a click ripple.
// Desktop pointers only, off for reduced motion. Nothing here hides or moves text.

const CARD = [
  '.glass-card', '.glass-panel', '.glass-neu-card', '.surface-elevated',
  '.sg-card', '.sg-problem', '.sg-plan', '.premium-solution-card',
  '.direct-capability-card', '.job-card', '.job-listing-card', '.eng-card',
  '.j-card', '.bg-surface.rounded-2xl', '.bg-surface.rounded-3xl', '.bg-surface.rounded-card',
  '.workspace-surface', '.workspace-metric', '.omc-card',
].join(',')

const MAGNET = [
  '.premium-button', '.ed-button', '.nav-cta', '.j-btn', '.sg-button', '.apple-btn-primary',
  '.eng-btn-primary', '.omc-magnetic', 'button[type=submit]',
].join(',')

const RIPPLE = [MAGNET, '.apple-btn-secondary', '.nav-theme', '.workspace-button', '.premium-admin button'].join(',')

const hasPseudo = (el, which) => {
  const c = getComputedStyle(el, which).content
  return c && c !== 'none' && c !== 'normal'
}

function prepareCard(el) {
  if (el.dataset.omcSpot) return el.dataset.omcSpot === '1'
  // Cards that draw their own ::before/::after keep them; they skip the spotlight.
  const ok = !hasPseudo(el, '::before') && !hasPseudo(el, '::after') && el.offsetWidth < 1100
  el.dataset.omcSpot = ok ? '1' : '0'
  if (ok) {
    el.classList.add('omc-spot-host')
    if (getComputedStyle(el).position === 'static') el.classList.add('omc-spot-static')
  }
  return ok
}

export default function InteractiveSurfaces() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')

    let litCard = null
    let pulled = null
    let frame = 0
    let last = null

    const clearCard = () => { litCard?.classList.remove('is-lit'); litCard = null }
    const clearMagnet = () => {
      if (!pulled) return
      pulled.classList.remove('is-pulled')
      pulled.style.removeProperty('--mag-x')
      pulled.style.removeProperty('--mag-y')
      pulled = null
    }

    const apply = () => {
      frame = 0
      const e = last
      if (!e) return
      const target = e.target instanceof Element ? e.target : null
      const card = target?.closest(CARD)
      if (card !== litCard) clearCard()
      if (card && prepareCard(card)) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--spot-x', `${e.clientX - r.left}px`)
        card.style.setProperty('--spot-y', `${e.clientY - r.top}px`)
        card.classList.add('is-lit')
        litCard = card
      }
      if (reduce.matches) return
      const btn = target?.closest(MAGNET)
      if (btn !== pulled) clearMagnet()
      if (btn && !btn.disabled) {
        const r = btn.getBoundingClientRect()
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
        btn.classList.add('omc-magnet', 'is-pulled')
        btn.style.setProperty('--mag-x', `${(dx * 5).toFixed(2)}px`)
        btn.style.setProperty('--mag-y', `${(dy * 4).toFixed(2)}px`)
        pulled = btn
      }
    }

    const onMove = (e) => {
      if (!fine.matches || e.pointerType !== 'mouse') return
      last = e
      if (!frame) frame = requestAnimationFrame(apply)
    }
    const onOut = (e) => { if (!e.relatedTarget) { clearCard(); clearMagnet() } }

    const onDown = (e) => {
      if (reduce.matches) return
      const btn = e.target instanceof Element ? e.target.closest(RIPPLE) : null
      if (!btn || btn.disabled) return
      const r = btn.getBoundingClientRect()
      if (r.width > 640) return
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative'
      let clip = btn.querySelector(':scope > .omc-ripple-clip')
      if (!clip) {
        clip = document.createElement('span')
        clip.className = 'omc-ripple-clip'
        clip.setAttribute('aria-hidden', 'true')
        btn.appendChild(clip)
      }
      const dot = document.createElement('span')
      const size = Math.max(r.width, r.height) * 2.2
      dot.className = 'omc-ripple'
      dot.style.width = dot.style.height = `${size}px`
      dot.style.left = `${e.clientX - r.left}px`
      dot.style.top = `${e.clientY - r.top}px`
      clip.appendChild(dot)
      window.setTimeout(() => dot.remove(), 700)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })
    document.addEventListener('pointerdown', onDown, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('pointerdown', onDown)
      if (frame) cancelAnimationFrame(frame)
      clearCard()
      clearMagnet()
    }
  }, [])
  return null
}
