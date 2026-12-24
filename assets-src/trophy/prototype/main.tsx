import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TrophyPrototypeApp } from './TrophyPrototypeApp';
import './prototype.css';

const rootEl = document.getElementById('trophy-proto-root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <TrophyPrototypeApp />
    </StrictMode>
  );
}
