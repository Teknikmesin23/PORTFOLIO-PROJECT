import { ensureWritableFetch } from '@/src/utils/browserCompat';
ensureWritableFetch(
  window as unknown as Record<string, unknown>,
  typeof Window !== 'undefined' ? (Window.prototype as unknown as Record<string, unknown>) : undefined
);

import { createRoot } from 'react-dom/client';
import { PreferencesProvider } from '@/src/context/PreferencesContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <PreferencesProvider>
    <App />
  </PreferencesProvider>
);
