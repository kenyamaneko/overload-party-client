/** アセットキャッシュ用の Service Worker を登録します */
export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js')
      console.log('[SW] Registered')
    } catch (e) {
      console.warn('[SW] Registration failed:', e)
    }
  }
}
