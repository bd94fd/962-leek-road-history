import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { parseHashState } from './utils/hashState';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const parsed = parseHashState(window.location.hash);
const isDefaultExploreHash =
  parsed.tab === 'explore' && !parsed.img && !parsed.story && !parsed.item && !parsed.q;

if (rootEl.hasChildNodes() && isDefaultExploreHash) {
  hydrateRoot(rootEl, app);
} else {
  if (rootEl.hasChildNodes()) {
    rootEl.replaceChildren();
  }
  createRoot(rootEl).render(app);
}
