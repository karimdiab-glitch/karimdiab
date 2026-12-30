import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import '@fontsource/caveat/500.css'
import './plain.css'
import Plain from './Plain'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Plain />
  </StrictMode>,
)

