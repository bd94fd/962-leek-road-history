import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { RootErrorBoundary } from './components/RootErrorBoundary';
import { isAudioPreviewHash, parseHashState } from './utils/hashState';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

const app = (
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>
);

const parsed = parseHashState(window.location.hash);
const isDefaultExploreHash =
  !isAudioPreviewHash(window.location.hash) &&
  parsed.tab === 'explore' &&
  !parsed.img &&
  !parsed.story &&
  !parsed.item &&
  !parsed.q &&
  !parsed.col &&
  !parsed.trail &&
  !parsed.walk;

if (rootEl.hasChildNodes() && isDefaultExploreHash) {
  hydrateRoot(rootEl, app);
} else {
  if (rootEl.hasChildNodes()) {
    rootEl.replaceChildren();
  }
  createRoot(rootEl).render(app);
}

const isProd = Boolean((import.meta as { env?: { PROD?: boolean } }).env?.PROD);
if (isProd && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is progressive enhancement; ignore offline/private-mode errors
    });
  });
}
