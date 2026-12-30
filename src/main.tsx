import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import '@fontsource/caveat/500.css'
import '@fontsource/caveat/600.css'
import './index.css'
import App from './App'
import { initHashRoute } from './lib/hashRoute'
import { initSound } from './lib/sound'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// No WebGL (old devices, locked-down browsers): the plain version has everything.
if (!hasWebGL()) {
  location.replace('/plain' + location.hash)
} else {
  initHashRoute()
  initSound()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
