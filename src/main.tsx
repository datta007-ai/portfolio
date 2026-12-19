import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SpeedInsights } from '@vercel/speed-insights/react';
import './index.css';
import { App } from './App';

// Load editorial Google Fonts on first frame after mount so CSS sheet parsing yields to initial React commit
if (typeof document !== 'undefined') {
  window.requestAnimationFrame(() => {
    const fontId = 'studio-latin-fonts';
    if (!document.getElementById(fontId)) {
      const link = document.createElement('link');
      link.id = fontId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Archivo:wght@800;900&family=Bodoni+Moda:ital,opsz,wght@1,6..96,500&family=DM+Mono:wght@400;500&family=Inter:wght@400;500;600;700;800&display=swap';
      document.head.appendChild(link);
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <SpeedInsights />
  </StrictMode>
);
