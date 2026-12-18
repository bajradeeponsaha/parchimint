import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const rootEl = document.getElementById('root');

if (rootEl) {
  const isPrerendered =
    !rootEl.innerHTML.includes('<!--app-html-->') &&
    rootEl.firstElementChild !== null;

  if (isPrerendered) {
    hydrateRoot(
      rootEl,
      <StrictMode>
        <App />
      </StrictMode>
    );
  } else {
    createRoot(rootEl).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  }
}
