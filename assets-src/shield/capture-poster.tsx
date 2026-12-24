import { createRoot } from 'react-dom/client';
import { CaptureApp } from './CaptureApp';

const el = document.getElementById('capture-root');
if (el) {
  createRoot(el).render(<CaptureApp />);
}
