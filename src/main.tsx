import '@fontsource-variable/bitter/wght.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
// Pfeile und Zeichen wie ₁ im Code, sonst springt eine Schrift mit anderer Breite ein.
import '@fontsource/ibm-plex-mono/extra-400.css';
import '@fontsource/ibm-plex-mono/extra-600.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/stil.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
