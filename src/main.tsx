import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA Service Worker Registration in production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    
    navigator.serviceWorker.register(swUrl, { scope: import.meta.env.BASE_URL })
      .then((registration) => {
        // Periodically check for updates
        setInterval(() => {
          registration.update().catch(() => {});
        }, 3600000); // Check every hour
        
        // Dispatch update event if there is a waiting service worker already installed
        if (registration.waiting) {
          window.dispatchEvent(new CustomEvent('sw-update', { detail: registration }));
        }

        // Listen for new updates that arrive during active session
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New updates are installed and ready to be loaded (waiting state)
                window.dispatchEvent(new CustomEvent('sw-update', { detail: registration }));
              }
            });
          }
        });
      })
      .catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
  });
}
