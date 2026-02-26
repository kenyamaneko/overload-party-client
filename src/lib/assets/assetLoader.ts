/** Register service worker for asset caching */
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

/** Preload critical assets */
export function preloadAssets(urls: string[]) {
  urls.forEach((url) => {
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = url
    document.head.appendChild(link)
  })
}
