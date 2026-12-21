import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fonts (self-hosted, Latin subset via fontsource)
import '@fontsource-variable/inter';
import '@fontsource-variable/geist-mono';

import './styles/globals.css';
import App from './App';
import { gsap, ScrollTrigger } from './lib/gsap';

// Dev-only handle for browser QA (drive the clock, inspect triggers). Stripped from production builds.
if (import.meta.env.DEV) {
  (window as unknown as { __motion: unknown }).__motion = { gsap, ScrollTrigger };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
