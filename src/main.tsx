import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Analytics} from '@vercel/analytics/react';
import App from './App.tsx';
import './index.css';

const shouldLoadAnalytics =
  import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  (window.location.hostname === 'aegismen.vercel.app' ||
    window.location.hostname.endsWith('.vercel.app'));

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    const storageKey = 'aegis_preload_reloaded_at';
    try {
      const last = Number(sessionStorage.getItem(storageKey) || 0);
      if (Date.now() - last > 10_000) {
        sessionStorage.setItem(storageKey, String(Date.now()));
        event.preventDefault();
        window.location.reload();
      }
    } catch {}
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {shouldLoadAnalytics && <Analytics />}
  </StrictMode>,
);
