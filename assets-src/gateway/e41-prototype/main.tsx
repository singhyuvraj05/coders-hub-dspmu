import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GatewayE41PrototypeApp } from './GatewayE41PrototypeApp';
import './prototype.css';

const rootEl = document.getElementById('e41-proto-root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <GatewayE41PrototypeApp />
    </StrictMode>
  );
}
