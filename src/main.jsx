import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import '@fontsource-variable/inter'
import './styles/tokens.css'
import { warmBackend } from './api/client.js'

warmBackend()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

import './styles/premium-home.css'
import './styles/home-editorial.css'
import './styles/home-portal.css'
import './styles/journal.css'

import './styles/admin-workspace.css'
import './styles/admin-theme.css'
import './styles/responsive-fixes.css'
import './styles/inner-pages.css'
import './styles/theme-light.css'
import './styles/motion.css'
