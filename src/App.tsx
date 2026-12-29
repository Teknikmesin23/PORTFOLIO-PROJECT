import {useAxonDevice} from '@/src/utils/axonEvents';
import { lazy, Suspense, useCallback, useMemo, useState, useEffect } from 'react';
import AboutSection from '@/src/components/AboutSection';
import BooksSection from '@/src/components/BooksSection';
import type { ModalState } from '@/src/components/ReaderModal';
import DeferredSection from '@/src/components/ui/DeferredSection';
import Elias, { type EliasBook } from '@/src/components/ui/elias-author-hero';

import { getSignalLostCopy, SignalLostErrorBoundary } from '@/src/components/SignalLostBoundary';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { useLocale, useThemeMode } from '@/src/context/PreferencesContext';
import { getCommentsLocalePack } from '@/src/data/commentsTranslations';
import { AUTHOR_PROFILE, PORTFOLIO_WORKS } from '@/src/data/portfolioData';
import { getArchiveStrings } from '@/src/data/readingArchive';
import { PORTRAIT_DIMENSIONS, PORTRAIT_SRC } from '@/src/styles/editorialAssets';
import {
  INITIAL_ADMIN_SHORTCUT_STATE,
  isEditableEventTarget,
  type AdminShortcutState,
} from '@/src/utils/adminTriggers';
import {advanceStudioShortcut,readStudioShortcut,matchesStudioModifiers,STUDIO_SHORTCUT_CHANGE_EVENT} from '@/src/utils/studioShortcuts';
import {isModeratorScreenEligible} from '@/src/utils/studioDevice';
import { buildCloudinarySrcSet, optimizeCloudinaryImage } from '@/src/utils/cloudinary';
import {
  deleteExperienceRecordInSupabase,
  fetchExperienceRecordsFromSupabase,
  loadLocalExperienceStore,
  mergeExperienceRecords,
  saveLocalExperienceStore,
  upsertExperienceRecordInSupabase,
  type ExperienceRecordStore,
} from '@/src/utils/experienceRecords';
import { CERITAKU_BOOK_ROUTE, isCeritakuBookPath } from '@/src/data/ceritakuBookRoute';
import type { WorkItem } from '@/src/utils/portfolio';
import { usePortfolioYear } from '@/src/utils/portfolioYear';

const AxonGuide = lazy(() => import('@/src/components/ui/AxonGuide'));
const PushpinTearFooter = lazy(() => import('@/src/components/ui/pushpin-tear-footer'));
const OwnerCommentWorkspace = lazy(() => import('@/src/components/ui/OwnerCommentWorkspace'));
const ModeratorPage = lazy(async () => { await import('@/src/components/ui/studio-profile-rings.css'); return import('@/src/components/ui/ModeratorPage'); });
const OwnerAccountSettings = lazy(() => import('@/src/components/ui/OwnerAccountSettings'));
const PortfolioAdminPanel = lazy(async () => { await import('@/src/components/ui/studio-profile-rings.css'); return import('@/src/components/ui/PortfolioAdminPanel'); });
const JournalSection = lazy(() => import('@/src/components/JournalSection'));
const CvPage = lazy(() => import('@/src/components/CvPage'));
const BookReaderPage = lazy(() => import('@/src/components/BookReaderPage'));
const SterlingGateKineticNavigation = lazy(() => import('@/src/components/ui/sterling-gate-kinetic-navigation'));
const EducationSection = lazy(() => import('@/src/components/EducationSection'));
const CertificatesSection = lazy(() => import('@/src/components/CertificatesSection'));
const ContactSection = lazy(() => import('@/src/components/ContactSection'));
const GallerySection = lazy(() => import('@/src/components/GallerySection'));
const LocationMapSection = lazy(() => import('@/src/components/LocationMapSection'));
const CommentsSection = lazy(() => import('@/src/components/CommentsSection'));
const PlaylistSection = lazy(() => import('@/src/components/PlaylistSection'));
const ReaderModal = lazy(() => import('@/src/components/ReaderModal'));
const VisitorStatsPanel = lazy(() => import('@/src/components/VisitorStatsPanel'));
const AdminLoginDialog = lazy(() => import('@/src/components/ui/AdminLoginDialog'));
const PhosphorCrt404 = lazy(() => import('@/src/components/ui/phosphor-crt-404'));

const HERO_PORTRAIT_WIDTHS = [480, 560, 640, 768, 960, 1280] as const;
const HERO_PORTRAIT_SIZES = '(max-width: 639px) 64vw, (max-width: 1023px) 58vw, 40vw';

const isCaptureMode = () =>
  typeof window !== 'undefined' && /[?&]capture=1/.test(window.location.search);

const isStudioFrame = () => typeof window !== 'undefined' && window.self!==window.top && new URLSearchParams(window.location.search).get('studioPreview')==='1';
const isCvRoute = () =>
  typeof window !== 'undefined' && /^\/cv\/?$/i.test(window.location.pathname);

const isAdminRoute = () => typeof window !== 'undefined' && /^\/admin\/?$/i.test(window.location.pathname);

const isBookRoute = () =>
  typeof window !== 'undefined' && isCeritakuBookPath(window.location.pathname);

const readInitialChapterHash = (): string | null => {
  if (typeof window === 'undefined' || !isBookRoute()) return null;
  const h = window.location.hash.replace(/^#/, '').trim();
  return h || null;
};

const isNotFoundRoute = () => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname || '/';
  return !(
    p === '/' ||
    /^\/index\.html$/i.test(p) ||
    /^\/cv\/?$/i.test(p) ||
    /^\/admin\/?$/i.test(p) ||
    isCeritakuBookPath(p)
  );
};

export default function App() {
  const currentYear = usePortfolioYear();
  const axonDevice = useAxonDevice();
  const { language, t } = useLocale();
  const managed=usePortfolioManagement();
  const profile={...AUTHOR_PROFILE,...Object.fromEntries(Object.entries(AUTHOR_PROFILE).filter(([,v])=>typeof v==='string').map(([k,v])=>[k,managed.field('biography','profile',k,v)]))} as typeof AUTHOR_PROFILE;
  const { theme } = useThemeMode();
  const signalCopy = useMemo(() => getSignalLostCopy(language), [language]);
  const phosphorColor = theme === 'dark' ? '#60a5fa' : '#2563eb';
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const commentsLocale = useMemo(() => getCommentsLocalePack(language), [language]);
  const [capture] = useState(isCaptureMode);
  const [showCvPage, setShowCvPage] = useState(isCvRoute);
  const [showBookPage, setShowBookPage] = useState(isBookRoute);
  const [bookChapterSlug, setBookChapterSlug] = useState<string | null>(readInitialChapterHash);
  const [showNotFound, setShowNotFound] = useState(isNotFoundRoute);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [offlineDismissed, setOfflineDismissed] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [showAdminPage,setShowAdminPage]=useState(isAdminRoute);
  const [adminLoginOpen, setAdminLoginOpen] = useState(isAdminRoute);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  useEffect(()=>{managed.setAdmin(isAdminVerified&&showAdminPage);},[isAdminVerified,showAdminPage,managed.setAdmin]);
  const [experienceStore, setExperienceStore] = useState<ExperienceRecordStore>(() =>
    loadLocalExperienceStore()
  );

  // Sync remote experience records when their section is approaching, or immediately for direct links/admin.
  useEffect(() => {
    if (showCvPage || showBookPage || showNotFound) return;
    let cancelled = false;
    let requested = false;
    let observer: IntersectionObserver | undefined;
    const runFetch = () => {
      if (cancelled || requested) return;
      requested = true;
      observer?.disconnect();
      void fetchExperienceRecordsFromSupabase().then((remote) => {
        if (cancelled || !remote) return;
        if (Object.keys(remote.overrides).length > 0 || remote.deletedIds.length > 0) {
          setExperienceStore(remote);
          saveLocalExperienceStore(remote);
        }
      }).catch(() => { /* cached or original entries stay available */ });
    };
    const targeted = () => /^#(?:books|research-publications|experience-records|project-development)$/.test(window.location.hash);
    const onHashChange = () => { if (targeted()) runFetch(); };
    const section = document.getElementById('books');
    if (isAdminVerified || targeted() || !section || typeof IntersectionObserver === 'undefined') runFetch();
    else {
      observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) runFetch(); }, {rootMargin:'650px 0px'});
      observer.observe(section);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [showCvPage, showBookPage, showNotFound, isAdminVerified]);

  const { merged: experienceWorks, overriddenIds: overriddenExperienceIds } = useMemo(
    () => mergeExperienceRecords(PORTFOLIO_WORKS, experienceStore),
    [experienceStore]
  );

  const handleSaveExperienceWork = useCallback(async (work: WorkItem): Promise<'synced' | 'local-only'> => {
    setExperienceStore((prev) => {
      const next: ExperienceRecordStore = {
        overrides: { ...prev.overrides, [work.id]: work },
        deletedIds: prev.deletedIds.filter((id) => id !== work.id),
      };
      saveLocalExperienceStore(next);
      return next;
    });
    return upsertExperienceRecordInSupabase(work);
  }, []);

  const handleDeleteExperienceWork = useCallback(async (id: string) => {
    setExperienceStore((prev) => {
      const nextOverrides = { ...prev.overrides };
      delete nextOverrides[id];
      const next: ExperienceRecordStore = {
        overrides: nextOverrides,
        deletedIds: prev.deletedIds.includes(id) ? prev.deletedIds : [...prev.deletedIds, id],
      };
      saveLocalExperienceStore(next);
      return next;
    });
    await deleteExperienceRecordInSupabase(id);
  }, []);

  const portraitUrl=managed.field('biography','profile','portraitSrc',PORTRAIT_SRC)||PORTRAIT_SRC;
  const optimizedPortraitSrc = useMemo(
    () => optimizeCloudinaryImage(portraitUrl, 960),
    [portraitUrl]
  );
  const optimizedPortraitSrcSet = useMemo(
    () => buildCloudinarySrcSet(portraitUrl, HERO_PORTRAIT_WIDTHS),
    [portraitUrl]
  );

  const heroBooks: EliasBook[] = useMemo(
    () => [...managed.entries('publications',PORTFOLIO_WORKS.filter(w=>w.category==='Publications'),w=>w.id),...managed.entries('experience',experienceWorks,w=>w.id)]
      .filter(w=>managed.enabled(w.category==='Publications'?'publications':'experience'))
      .map(w => {
        const group=w.category==='Publications'?'publications':'experience';
        const localized=t.books.items[w.id];
        return {
          label:managed.field(group,w.id,'label',localized?.label??w.label??''),
          title:managed.field(group,w.id,'title',localized?.title??w.title??''),
          coverLines:managed.field(group,w.id,'coverLines',localized?.coverLines??w.coverLines??[]),
          topics:managed.field(group,w.id,'topics',localized?.topics??w.topics??[]),
          art:w.art||'path',colors:w.colors||{cover:'#e8dfcf',type:'#222',spine:'#b8a894'},
          chapter:managed.field(group,w.id,'chapter',localized?.chapter??w.chapter??''),
          chapterTitle:managed.field(group,w.id,'chapterTitle',localized?.chapterTitle??w.chapterTitle??''),
          text:managed.field(group,w.id,'excerpt',localized?.excerpt??w.excerpt??''),
        };
      }),
    [t,managed,experienceWorks]
  );

  useEffect(() => {
    const onPopState = () => {
      setShowAdminPage(isAdminRoute());
      setShowCvPage(isCvRoute());
      setShowBookPage(isBookRoute());
      setBookChapterSlug(readInitialChapterHash());
      setShowNotFound(isNotFoundRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onOffline = () => {
      setIsOffline(true);
      setOfflineDismissed(false);
    };
    const onOnline = () => {
      setIsOffline(false);
      setOfflineDismissed(false);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // Studio shortcuts are local navigation preferences; the login gate still verifies identity.
  useEffect(()=>{
    if(showCvPage||showAdminPage||isStudioFrame()||/^\/moderator\/?$/i.test(window.location.pathname))return;
    let state:AdminShortcutState={...INITIAL_ADMIN_SHORTCUT_STATE},modState:AdminShortcutState={...INITIAL_ADMIN_SHORTCUT_STATE};
    const reset=()=>{state={...INITIAL_ADMIN_SHORTCUT_STATE};modState={...INITIAL_ADMIN_SHORTCUT_STATE};};
    const onKeyDown=(event:KeyboardEvent)=>{
      const editable=isEditableEventTarget(event.target)||isEditableEventTarget(document.activeElement);
      const input={key:event.key,code:event.code,shiftKey:event.shiftKey,ctrlKey:event.ctrlKey,altKey:event.altKey,metaKey:event.metaKey,repeat:event.repeat,nowMs:Date.now(),isEditableTarget:editable};
      const ownerConfig=readStudioShortcut('owner'),moderatorConfig=readStudioShortcut('moderator');
      const owner=advanceStudioShortcut(state,input,ownerConfig),moderator=advanceStudioShortcut(modState,input,moderatorConfig);
      state=owner.nextState;modState=moderator.nextState;
      if(moderator.triggered&&!adminLoginOpen&&isModeratorScreenEligible()){event.preventDefault();reset();window.location.assign('/moderator');return;}
      if(owner.triggered&&!adminLoginOpen){event.preventDefault();reset();if(isAdminVerified)openAdminPage();else setAdminLoginOpen(true);}
    };
    const onKeyUp=(event:KeyboardEvent)=>{
      if(!matchesStudioModifiers(event,readStudioShortcut('owner')))state={...INITIAL_ADMIN_SHORTCUT_STATE};
      if(!matchesStudioModifiers(event,readStudioShortcut('moderator')))modState={...INITIAL_ADMIN_SHORTCUT_STATE};
    };
    window.addEventListener('keydown',onKeyDown);window.addEventListener('keyup',onKeyUp);window.addEventListener('blur',reset);window.addEventListener(STUDIO_SHORTCUT_CHANGE_EVENT,reset);window.addEventListener('storage',reset);
    return()=>{window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);window.removeEventListener('blur',reset);window.removeEventListener(STUDIO_SHORTCUT_CHANGE_EVENT,reset);window.removeEventListener('storage',reset);};
  },[showCvPage,showAdminPage,adminLoginOpen,isAdminVerified]);

  const openAdminPage=()=>{if(!isAdminRoute())window.history.pushState({view:'admin'},'','/admin');setShowAdminPage(true);setShowCvPage(false);setShowBookPage(false);setShowNotFound(false);setMenuOpen(false);setModal(null);window.scrollTo(0,0);};
  const returnFromAdmin=(section?:string)=>{window.history.pushState({view:'portfolio'},'','/'+(section?'#'+section:''));setShowAdminPage(false);setAdminLoginOpen(false);requestAnimationFrame(()=>{if(section)document.getElementById(section)?.scrollIntoView({block:'start'});else window.scrollTo(0,0);});};
  // Canonical production URLs for public SPA routes. Preview/admin indexing rules remain untouched.
  useEffect(() => {
    if (showAdminPage || showNotFound || isStudioFrame() || /^\/moderator\/?$/i.test(window.location.pathname)) return;
    const path = showBookPage ? CERITAKU_BOOK_ROUTE : showCvPage ? '/cv' : '/';
    const link = document.createElement('link');
    link.rel = 'canonical';
    link.href = 'https://myzainportfolio.netlify.app' + path;
    document.head.appendChild(link);
    return () => link.remove();
  }, [showAdminPage, showNotFound, showBookPage, showCvPage]);
  useEffect(()=>{if(!showAdminPage)return;const meta=document.createElement('meta');meta.name='robots';meta.content='noindex, nofollow';document.head.appendChild(meta);const title=document.title;document.title='Content studio | DAFFA ZAIN';return()=>{meta.remove();document.title=title;};},[showAdminPage]);
  const handleAdminSignOut = useCallback(() => {
    setIsAdminVerified(false);
    if(isAdminRoute()){window.history.replaceState({view:'portfolio'},'','/');setShowAdminPage(false);setAdminLoginOpen(false);}
    void import('@/src/utils/supabaseComments').then((m) => m.signOutAdmin());
  }, []);

  const handleViewCv = useCallback(() => {
    if(profile.cvPath.startsWith('https://')){window.open(profile.cvPath,'_blank','noopener,noreferrer');return;}
    if (typeof window !== 'undefined' && !isCvRoute()) {
      const search = window.location.search || '';
      window.history.pushState({ view: 'cv' }, '', `/cv${search}`);
    }
    setMenuOpen(false);
    setModal(null);
    setShowCvPage(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [profile.cvPath]);

  const handleBackToPortfolio = useCallback(() => {
    if (typeof window !== 'undefined' && isCvRoute()) {
      const search = window.location.search || '';
      window.history.pushState({ view: 'portfolio' }, '', `/${search}`);
    }
    setShowCvPage(false);
    setShowBookPage(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenBook = useCallback((chapterSlug?: string | null) => {
    const hash = chapterSlug ? `#${chapterSlug}` : '';
    if (typeof window !== 'undefined') {
      window.history.pushState({ view: 'book', chapter: chapterSlug ?? null }, '', `${CERITAKU_BOOK_ROUTE}${hash}`);
    }
    setMenuOpen(false);
    setModal(null);
    setShowCvPage(false);
    setShowNotFound(false);
    setBookChapterSlug(chapterSlug ?? null);
    setShowBookPage(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleBackToArchive = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.history.pushState({ view: 'portfolio' }, '', '/#journal');
    }
    setShowBookPage(false);
    setBookChapterSlug(null);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        document.getElementById('journal')?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 40);
    });
  }, []);

  const handleScrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFooterAction = (label: string, href?: string) => {
    const key = label.toLowerCase();
    if (key === t.footer.privacy.toLowerCase() || key === 'privacy') {
      setModal({
        type: 'info',
        kind: 'privacy',
        contactEmail: profile.email,
      });
      return;
    }
    if (key === t.footer.terms.toLowerCase() || key === 'terms') {
      setModal({
        type: 'info',
        kind: 'terms',
        contactEmail: profile.email,
      });
      return;
    }
    if (href === '#contact' || key === t.footer.sayHi.toLowerCase()) {
      handleScrollToContact();
    }
  };

  const handleReturnHomeFromCrt = useCallback((event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (typeof window !== 'undefined') {
      window.history.pushState({ view: 'portfolio' }, '', '/');
    }
    setShowNotFound(false);
    setShowCvPage(false);
    setShowBookPage(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const offlineOverlay = isOffline && !offlineDismissed ? (
    <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-label={signalCopy.eyebrowOffline}>
      <Suspense fallback={<div className="min-h-screen bg-[#080c16]" />}>
        <PhosphorCrt404
          code="OFF"
          eyebrow={signalCopy.eyebrowOffline}
          messages={signalCopy.messagesOffline}
          homeLabel={signalCopy.retryLabel}
          homeHref="/"
          phosphor={phosphorColor}
          brand="ZAIN TELEMETRY"
          hint={signalCopy.hint}
          dismissLabel={signalCopy.dismissLabel}
          onDismiss={() => setOfflineDismissed(true)}
          onHome={(e) => {
            e.preventDefault();
            if (typeof navigator !== 'undefined' && navigator.onLine) {
              setIsOffline(false);
              setOfflineDismissed(false);
            } else if (typeof window !== 'undefined') {
              window.location.reload();
            }
          }}
        />
      </Suspense>
    </div>
  ) : null;

  if(typeof window!=='undefined'&&/^\/moderator\/?$/i.test(window.location.pathname))return <Suspense fallback={<div className="min-h-screen bg-[var(--bg-page)]"/>}><ModeratorPage/></Suspense>;
  if(showAdminPage){return <SignalLostErrorBoundary phosphor={phosphorColor}>{offlineOverlay}{isAdminVerified?<Suspense fallback={<div className="min-h-screen bg-[var(--bg-page)]"/>}><PortfolioAdminPanel experienceWorks={experienceWorks} onSignOut={handleAdminSignOut} onReturn={()=>returnFromAdmin()} renderLegacy={(key,refresh)=><Suspense fallback={<div className="p-4 text-sm">Loading management tools…</div>}>{key==='legacy-settings'?<OwnerAccountSettings onSignOut={handleAdminSignOut}/>:key==='legacy-journal'?<JournalSection isAdminVerified adminOnly onAdminChange={refresh} onSelectBerkshire={()=>{}}/>:key==='legacy-comments'?<OwnerCommentWorkspace onSignOut={handleAdminSignOut} onAdminChange={refresh}/>:key==='legacy-playlist'?<PlaylistSection isAdminVerified adminOnly onAdminChange={refresh}/>:key==='legacy-experience'?<BooksSection isAdminVerified adminOnly onSelectWork={()=>{}} experienceWorks={experienceWorks} overriddenExperienceIds={overriddenExperienceIds} onSaveExperienceWork={async w=>{const result=await handleSaveExperienceWork(w);refresh();return result;}} onDeleteExperienceWork={async id=>{await handleDeleteExperienceWork(id);refresh();}}/>:null}</Suspense>}/></Suspense>:<div className="cv-studio-stage min-h-screen flex items-center justify-center text-[var(--text-ink)] p-5"><div className="liquid-glass-card rounded-[28px] px-6 py-8 sm:px-9 max-w-md w-full text-center"><div className="flex flex-col items-center gap-4"><span className="liquid-glass-pill-btn inline-flex items-center justify-center rounded-[16px] p-1"><img src="https://res.cloudinary.com/df0razmlr/image/upload/v1786723366/PORTFOLIO_LOGO_pn7hho.png" width="54" height="54" className="rounded-xl bg-[#f7f6f2]" alt="DAFFA ZAIN"/></span><h1 className="text-2xl font-bold tracking-wide leading-tight">CONTENT STUDIO</h1></div><p className="mt-3 mb-6 mx-auto max-w-[280px] text-[13px] leading-relaxed text-[var(--text-muted)]">This workspace is restricted to the verified owner.</p><div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"><button className="liquid-glass-pill-btn rounded-full min-h-[44px] w-full px-3 py-2 text-[13px] font-semibold inline-flex items-center justify-center" onClick={()=>setAdminLoginOpen(true)}>Verify identity</button><button className="liquid-glass-pill-btn rounded-full min-h-[44px] w-full px-3 py-2 text-[13px] font-semibold inline-flex items-center justify-center" onClick={()=>returnFromAdmin()}>Back to portfolio</button></div></div>{adminLoginOpen&&<Suspense fallback={null}><AdminLoginDialog isOpen copy={commentsLocale} onClose={()=>setAdminLoginOpen(false)} onSuccess={()=>{setIsAdminVerified(true);openAdminPage();}}/></Suspense>}</div>}</SignalLostErrorBoundary>;}

  if (showNotFound) {
    return (
      <SignalLostErrorBoundary phosphor={phosphorColor}>
        <Suspense fallback={<div className="min-h-screen bg-[#080c16]" />}>
          <PhosphorCrt404
            code="404"
            eyebrow={signalCopy.eyebrow404}
            messages={signalCopy.messages404}
            homeLabel={signalCopy.homeLabel}
            homeHref="/"
            phosphor={phosphorColor}
            brand="ZAIN TELEMETRY"
            hint={signalCopy.hint}
            onHome={handleReturnHomeFromCrt}
          />
        </Suspense>
      </SignalLostErrorBoundary>
    );
  }

  if (showCvPage) {
    return (
      <SignalLostErrorBoundary phosphor={phosphorColor}>
        {offlineOverlay}
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg-page)]" />}>
          <CvPage onBackToPortfolio={handleBackToPortfolio} />
        </Suspense>
      </SignalLostErrorBoundary>
    );
  }

  if (showBookPage) {
    return (
      <SignalLostErrorBoundary phosphor={phosphorColor}>
        {offlineOverlay}
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg-page)]" />}>
          <BookReaderPage
            initialChapterSlug={bookChapterSlug}
            onBackToArchive={handleBackToArchive}
          />
        </Suspense>
      </SignalLostErrorBoundary>
    );
  }

  return (
    <SignalLostErrorBoundary phosphor={phosphorColor}>
    <div className={`min-h-screen bg-[var(--bg-page)] text-[var(--text-ink)] ${axonDevice ? "axon-orb-lane" : ""}`}>
      {offlineOverlay}

      {/* Sterling Gate GSAP Kinetic Fullscreen Navigation Drawer */}
      {(menuMounted || menuOpen) && <Suspense fallback={null}><SterlingGateKineticNavigation
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        email={profile.email}
        phone={profile.phone}
        fullName={profile.fullName}
        onViewCv={handleViewCv}
      /></Suspense>}

      <main id="top">
        <Elias
          reducedMotion={capture ? true : undefined}
          skipSplash={true}
          menuOpen={menuOpen}
          onMenuOpen={() => { setMenuMounted(true); setMenuOpen((prev) => !prev); }}
          brand={{ name: profile.firstName, href: '#top' }}
          navLinks={{
            left: [
              { label: t.nav.home, href: '#top', active: true },
              { label: t.nav.about, href: '#about' },
            ],
            right: [
              { label: t.nav.education, href: '#education' },
              { label: t.nav.certificates, href: '#certificates' },
            ],
          }}
          navCta={{ label: t.nav.contact, href: '#contact' }}
          navStatus={{ label: t.nav.statusLabel, detail: String(currentYear) }}
          name={{ first: profile.firstName, last: profile.lastName }}
          intro={{
            roles: t.hero.roles,
            headline: t.hero.headline,
            description: t.hero.description,
          }}
          portrait={{
            src: optimizedPortraitSrc,
            srcSet: optimizedPortraitSrcSet,
            sizes: HERO_PORTRAIT_SIZES,
            width: PORTRAIT_DIMENSIONS.width,
            height: PORTRAIT_DIMENSIONS.height,
            alt: t.hero.portraitAlt,
          }}
          books={heroBooks}
          bookCard={{
            href: '#books',
            open: t.hero.bookOpen,
            close: t.hero.bookClose,
            folio: '1',
          }}
          letter={{
            eyebrow: t.hero.letterEyebrow,
            greeting: t.hero.letterGreeting,
            stamp: t.hero.letterStamp,
            postmark: t.hero.letterPostmark,
            seal: 'D',
            sealing: t.hero.letterSealing,
            messages: t.hero.letterMessages,
            categories: t.hero.letterCategories,
            counter: t.hero.letterCounter,
          }}
          socialLinks={managed.entries('socials', [{id:'linkedin',label:'LinkedIn',href:profile.linkedinUrl,iconSrc:''},{id:'github',label:'GitHub',href:profile.githubUrl,iconSrc:''},{id:'orcid',label:'ORCID',href:profile.orcidUrl,iconSrc:''}],v=>v.id).filter(v=>v.href).map(v=>({label:v.label,href:v.href,iconSrc:v.iconSrc}))}
        />

        {managed.enabled('about') && <AboutSection onViewCv={handleViewCv} />}
        {managed.enabled('education') && <DeferredSection anchorId="education" minHeightClass="min-h-[620px]" rootMargin="220px 0px" forceMount={capture}><Suspense fallback={<div id="education" className="min-h-[620px] border-t border-[var(--border-line)]" />}><EducationSection onSelectMilestone={(milestone) => setModal({ type: 'education', milestone })} /></Suspense></DeferredSection>}
        {(managed.enabled('books')) && <BooksSection
          onSelectWork={(work) => setModal({ type: 'work', work })}
          onSelectProject={(project) => setModal({ type: 'project', project })}
          experienceWorks={experienceWorks}
          overriddenExperienceIds={overriddenExperienceIds}
          isAdminVerified={false}

        />}
        {managed.enabled('certificates') && <DeferredSection anchorId="certificates" minHeightClass="min-h-[620px]" rootMargin="220px 0px" forceMount={capture}><Suspense fallback={<div id="certificates" className="min-h-[620px] border-t border-[var(--border-line)]" />}><CertificatesSection onSelectCertificate={(certificate) => setModal({ type: 'credential', certificate })} /></Suspense></DeferredSection>}
        {managed.enabled('gallery') && <DeferredSection anchorId="gallery" minHeightClass="min-h-[380px]">
          <Suspense fallback={<div className="min-h-[380px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
            <GallerySection
              isModalOpen={modal?.type === 'gallery'}
              onSelectPlate={(index, artworks) => setModal({ type: 'gallery', index, artworks })}
            />
          </Suspense>
        </DeferredSection>}
        {(managed.enabled('journal')) && <DeferredSection anchorId="journal" minHeightClass="min-h-[480px]" >
          <Suspense fallback={<div id="journal" className="min-h-[480px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
            <JournalSection
              isAdminVerified={false}
              onSelectEssay={(essay) => setModal({ type: 'essay', essay })}
              onSelectBerkshire={(letter) => setModal({ type: 'berkshire', letter })}
              onOpenBook={handleOpenBook}
            />
          </Suspense>
        </DeferredSection>}
        {managed.enabled('location') && <DeferredSection anchorId="location" minHeightClass="min-h-[320px]">
          <Suspense fallback={<div className="min-h-[320px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
            <LocationMapSection />
          </Suspense>
        </DeferredSection>}
        {managed.enabled('contact') && <DeferredSection anchorId="contact" minHeightClass="min-h-[580px]" rootMargin="220px 0px" forceMount={capture}><Suspense fallback={<div id="contact" className="min-h-[580px] border-t border-[var(--border-line)]" />}><ContactSection email={profile.email} phone={profile.phone} onViewCv={handleViewCv} /></Suspense></DeferredSection>}
        {(managed.enabled('comments')) && <DeferredSection anchorId="comments" minHeightClass="min-h-[280px]">
          <Suspense fallback={<div className="min-h-[280px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
            <CommentsSection
              isAdminVerified={false}
              adminLoginOpen={adminLoginOpen}

            />
          </Suspense>
        </DeferredSection>}
        {(managed.enabled('playlist')) && <DeferredSection
          anchorId="playlist"
          minHeightClass="min-h-[420px]"
          forceMount={(() => {
            if (typeof window === 'undefined') return false;
            try {
              const params = new URLSearchParams(window.location.search);
              const hasCallback = Boolean((params.get('code') || params.get('error')) && params.get('state'));
              const hasStoredState = Boolean(window.sessionStorage.getItem('daffa_spotify_pkce_state_v1'));
              return hasCallback && hasStoredState;
            } catch {
              return false;
            }
          })()}
        >
          <Suspense fallback={<div className="min-h-[420px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
            <PlaylistSection isAdminVerified={false} />
          </Suspense>
        </DeferredSection>}
      </main>

      <DeferredSection anchorId="footer" minHeightClass="ea-footer-reserved" className="bg-[var(--bg-page)]" rootMargin="700px 0px" forceMount={capture||isStudioFrame()}>
      <Suspense fallback={<div id="footer" className="ea-footer-reserved bg-[var(--bg-page)]" aria-hidden="true"/>}>
      <PushpinTearFooter
        brand="zainproject."
        name={profile.fullName.toLowerCase()}
        logoHref="#top"
        logo={
          <span
            style={{
              fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
              fontSize: '1.22em',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            DAFFA ZAIN
          </span>
        }
        autoTheme
        seed={23}
        height="clamp(660px, 88svh, 820px)"
        fontSans="'Figtree', ui-sans-serif, system-ui, sans-serif"
        email={profile.email}
        newsletter={{
          label: t.footer.newsletterLabel,
          placeholder: archive.footer.newsletterPlaceholder,
        }}
        status={{ label: t.footer.statusLabel, href: '#contact' }}
        showCalendar
        showCritters={false}
        timeZone="device"
        timeLabel=""
        socials={managed.entries('socials',[{id:'linkedin',icon:'linkedin' as const,label:'LinkedIn',href:profile.linkedinUrl,iconSrc:''},{id:'github',icon:'github' as const,label:'GitHub',href:profile.githubUrl,iconSrc:''},{id:'orcid',icon:'globe' as const,label:'ORCID',href:profile.orcidUrl,iconSrc:''}],v=>v.id).filter(v=>v.href).map(v=>({icon:v.icon==='linkedin'||v.icon==='github'?v.icon:'globe',label:v.label,href:v.href,iconSrc:v.iconSrc}))}
        columns={[
          {
            title: archive.footer.indexHeading,
            links: [
              { label: t.nav.about, href: '#about' },
              { label: t.nav.education, href: '#education' },
              { label: t.nav.works, href: '#books' },
              { label: commentsLocale.heading, href: '#comments' },
            ],
            cta: { label: archive.footer.certsCta, href: '#certificates' },
          },
          {
            title: archive.footer.archiveHeading,
            links: [
              { label: t.nav.gallery, href: '#gallery' },
              { label: archive.menuLabel, href: '#journal' },
              { label: t.nav.location, href: '#location' },
              { label: 'Spotify', href: '#playlist' },
            ],
            cta: { label: archive.footer.writeCta, href: '#contact' },
          },
        ]}
        sideLinks={[
          { icon: 'shield', label: t.footer.privacy, href: '#privacy' },
          { icon: 'doc', label: t.footer.terms, href: '#terms' },
        ]}
        chat={{ label: t.footer.sayHi, href: '#contact' }}
        copyright={`© ${currentYear} ${profile.fullName}`}
        mobileCredit={`Mechanical Engineering · ${currentYear} · Daffa Zain`}
        credit="MECHANICAL ENGINEERING"
        handle={{ label: 'Project Development', href: '#project-development' }}
        labels={{
          backToTop: archive.footer.backToTop,
          copyEmail: archive.footer.copyEmail,
          copiedEmail: archive.footer.copiedEmail,
          subscribe: archive.footer.subscribe,
          subscribed: archive.footer.subscribed,
          repinAria: archive.footer.repinAria,
        }}
        statsToggle={{
          label: commentsLocale.statsToggleLabel,
          open: statsOpen,
          onToggle: () => setStatsOpen((prev) => !prev),
        }}
        onAdminHoldTrigger={() => {
          if(isStudioFrame())return;
          if(isAdminVerified)openAdminPage();else setAdminLoginOpen(true);
        }}
        onLinkAction={handleFooterAction}
      />
      </Suspense>
      </DeferredSection>

      {axonDevice && !capture && !isStudioFrame() && !menuOpen && !adminLoginOpen && <Suspense fallback={null}><AxonGuide language={language} fullName={profile.fullName}/></Suspense>}

      {statsOpen && (
        <Suspense fallback={null}>
          <VisitorStatsPanel
            isOpen={statsOpen}
            onClose={() => setStatsOpen(false)}
          />
        </Suspense>
      )}

      {adminLoginOpen && (
        <Suspense fallback={null}>
          <AdminLoginDialog
            isOpen={adminLoginOpen}
            copy={commentsLocale}
            onClose={() => setAdminLoginOpen(false)}
            onSuccess={() => {setIsAdminVerified(true);openAdminPage();}}
          />
        </Suspense>
      )}

      {modal && (
        <Suspense fallback={null}>
          <ReaderModal
            modal={modal}
            onClose={() => setModal(null)}
            overriddenExperienceIds={overriddenExperienceIds}
            onNavigateGallery={(nextIndex) => setModal((current)=>current?.type==='gallery'?{...current,index:nextIndex}:current)}
            onNavigateBerkshire={(nextLetter) => setModal({ type: 'berkshire', letter: nextLetter })}
            onNavigateCertificate={(nextCertificate) =>
              setModal({ type: 'credential', certificate: nextCertificate })
            }
            onNavigateProject={(nextProject) => setModal({ type: 'project', project: nextProject })}
          />
        </Suspense>
      )}
    </div>
    </SignalLostErrorBoundary>
  );
}
