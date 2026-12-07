import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/components.css';
import './styles/app.css';
import { App } from './App';
import { clearStoredDemo } from './state/store';

// ?reset=1 starts the demo over.
const url = new URL(window.location.href);
if (url.searchParams.get('reset') === '1') {
  clearStoredDemo();
  url.searchParams.delete('reset');
  url.hash = '#/';
  window.history.replaceState(null, '', url.toString());
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
