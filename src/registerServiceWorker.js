export function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  const register = () => navigator.serviceWorker.register('/sw.js').catch(error => console.warn('Offline cache unavailable:', error.message))
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
