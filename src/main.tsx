import { createRoot } from 'react-dom/client';
import { StrictMode } from 'react';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const nouveau = registration.installing;
          nouveau?.addEventListener('statechange', () => {
            if (nouveau.state === 'installed' && navigator.serviceWorker.controller
              && !sessionStorage.getItem('nomadly-sw-recharge')) {
              sessionStorage.setItem('nomadly-sw-recharge', '1');
              window.location.reload();
            }
          });
        });
        return registration.update();
      })
      .catch(() => undefined);
  });
}
