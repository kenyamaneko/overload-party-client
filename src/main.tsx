import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { restoreDevAuth } from '@/lib/auth'
import App from './App'
import './index.css'

// Restore dev auth synchronously before React renders
// so that idToken is available for the first API calls.
restoreDevAuth()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
