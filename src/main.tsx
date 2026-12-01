import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerServiceWorker } from './lib/pwa.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

window.addEventListener('load', () => {
  const container = navigator.serviceWorker
  registerServiceWorker(container).then((result) => {
    if (!result.ok) {
      console.info(`Service worker not registered: ${result.message}`)
    }
  })
})
