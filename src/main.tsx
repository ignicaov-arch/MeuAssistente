import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';

function installChunkErrorRecovery() {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    const key = 'ma_chunk_reload_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    const now = Date.now();
    if (now - last > 10_000) {
      sessionStorage.setItem(key, String(now));
      window.location.reload();
    }
  });
}

installChunkErrorRecovery();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
