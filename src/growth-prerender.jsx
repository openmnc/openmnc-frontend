import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import { HelmetProvider } from 'react-helmet-async'
import SocialMediaGrowth, { growthPath } from './pages/SocialMediaGrowth.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'

export function renderGrowth() {
  const context = {}
  const body = renderToString(<HelmetProvider context={context}><StaticRouter location={growthPath}><div className="premium-site dark premium-inner-page min-h-screen"><a className="skip-link" href="#main-content">Skip to content</a><Navbar /><main id="main-content"><SocialMediaGrowth /></main><Footer /></div></StaticRouter></HelmetProvider>)
  const { helmet } = context
  return { body, head: helmet.title.toString() + helmet.meta.toString() + helmet.link.toString() + helmet.script.toString() }
}
