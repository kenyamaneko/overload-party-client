import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { restoreDevAuth } from '@/lib/auth'
import { registerServiceWorker } from '@/lib/assets/assetLoader'
import '@/i18n'
import App from './App'
import './index.css'

// Restore dev auth synchronously before React renders
// so that idToken is available for the first API calls.
const restored = restoreDevAuth()
console.log('[main] restoreDevAuth:', restored, 'token:', localStorage.getItem('op_dev_auth'))

registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
