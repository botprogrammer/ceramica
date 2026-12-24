// Entry point: fonts, styles, and the app inside an error boundary.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/fraunces/latin-600.css';
import './styles.css';
import { App } from './App';
import { ErrorBoundary } from './ui/ErrorBoundary';

document.getElementById('boot')?.remove();
const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}
