import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
// tgwmv2.css imports primitives.css then tokens.css, then defines components
import './styles/tgwmv2.css'
import { applyTheme, getStoredTheme } from './lib/theme'

// Apply the saved theme (default: light) before the first render
applyTheme(getStoredTheme())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
