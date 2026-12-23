import { ensureWritableFetch } from '@/src/utils/browserCompat';
ensureWritableFetch(
  window as unknown as Record<string, unknown>,
  typeof Window !== 'undefined' ? (Window.prototype as unknown as Record<string, unknown>) : undefined
);

import { createRoot } from 'react-dom/client';
import { PortfolioManagementProvider } from '@/src/context/PortfolioManagementContext';
import { PreferencesProvider } from '@/src/context/PreferencesContext';
import App from './App.tsx';
import './index.css';
import './components/ui/moderator-identity.css';
import { syncProfileShimmers } from './utils/profileShimmer';

syncProfileShimmers();

createRoot(document.getElementById('root')!).render(
  <PortfolioManagementProvider>
    <PreferencesProvider>
      <App />
    </PreferencesProvider>
  </PortfolioManagementProvider>
);
