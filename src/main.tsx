import { ensureWritableFetch } from '@/src/utils/browserCompat';
ensureWritableFetch(
  window as unknown as Record<string, unknown>,
  typeof Window !== 'undefined' ? (Window.prototype as unknown as Record<string, unknown>) : undefined
);

import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { PortfolioManagementProvider } from '@/src/context/PortfolioManagementContext';
import { PreferencesProvider } from '@/src/context/PreferencesContext';
import App from './App.tsx';
import './index.css';

const root=createRoot(document.getElementById('root')!);
if (/^\/moderator-invite\/?$/i.test(window.location.pathname)) {
  // The server never receives the fragment. Remove it before any candidate fetch or rendering.
  let token:string|null=null;
  const fragment=window.location.hash;
  const match=fragment.match(/^#(?:token=)?([a-f0-9]{64})$/);
  if(match) token=match[1];
  try {window.history.replaceState(null,'','/moderator-invite');} catch {token=null;}
  const robots=document.querySelector<HTMLMetaElement>('meta[name="robots"]')||document.createElement('meta');
  robots.name='robots';robots.content='noindex, nofollow, noarchive';if(!robots.isConnected)document.head.appendChild(robots);
  const referrer=document.querySelector<HTMLMetaElement>('meta[name="referrer"]')||document.createElement('meta');
  referrer.name='referrer';referrer.content='no-referrer';if(!referrer.isConnected)document.head.appendChild(referrer);
  document.title='Undangan Moderator | DAFFA ZAIN';
  const takeToken=()=>{const value=token;token=null;return value;};
  const ModeratorInvitePage=lazy(()=>import('@/src/components/ui/ModeratorInvitePage'));
  root.render(<Suspense fallback={<div role="status" className="min-h-screen grid place-items-center">Memuat undangan…</div>}><ModeratorInvitePage takeToken={takeToken}/></Suspense>);
} else {
  root.render(<PortfolioManagementProvider><PreferencesProvider><App/></PreferencesProvider></PortfolioManagementProvider>);
}

