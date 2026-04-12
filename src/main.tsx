import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { restoreDevAuth } from '@/lib/auth'
import { registerServiceWorker } from '@/lib/assets/assetLoader'
import i18n from '@/i18n'
import { useSettingsStore } from '@/stores/settingsStore'
import App from './App'
import './index.css'

// settingsStore の言語変更を i18next に同期
useSettingsStore.subscribe((state) => {
  if (i18n.language !== state.language) {
    i18n.changeLanguage(state.language)
  }
})

// React レンダリング前に dev auth を同期的に復元し、
// 最初の API 呼び出しに idToken が利用可能な状態にする
const restored = restoreDevAuth()
console.log('[main] restoreDevAuth:', restored, 'token:', localStorage.getItem('op_dev_auth'))

registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
