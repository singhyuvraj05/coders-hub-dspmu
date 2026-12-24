import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PosterCaptureApp } from './PosterCaptureApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <PosterCaptureApp />
    </StrictMode>
  );
}
