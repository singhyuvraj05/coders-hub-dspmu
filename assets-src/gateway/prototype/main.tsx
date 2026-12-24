import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GatewayPrototypeApp } from './GatewayPrototypeStage';
import './prototype.css';

const rootEl = document.getElementById('prototype-root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <GatewayPrototypeApp />
    </StrictMode>
  );
}
