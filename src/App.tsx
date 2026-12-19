import { lazy, Suspense, useCallback, useMemo, useState, useEffect } from 'react';
import AboutSection from '@/src/components/AboutSection';
import BooksSection from '@/src/components/BooksSection';
import CertificatesSection from '@/src/components/CertificatesSection';
import ContactSection from '@/src/components/ContactSection';
import EducationSection from '@/src/components/EducationSection';
import JournalSection from '@/src/components/JournalSection';
import type { ModalState } from '@/src/components/ReaderModal';
import VisitorStatsPanel from '@/src/components/VisitorStatsPanel';
import AdminLoginDialog from '@/src/components/ui/AdminLoginDialog';
import Elias, { type EliasBook } from '@/src/components/ui/elias-author-hero';
import PushpinTearFooter from '@/src/components/ui/pushpin-tear-footer';
import SterlingGateKineticNavigation from '@/src/components/ui/sterling-gate-kinetic-navigation';
import { getSignalLostCopy, SignalLostErrorBoundary } from '@/src/components/SignalLostBoundary';
import { useLocale, useThemeMode } from '@/src/context/PreferencesContext';
import { getCommentsLocalePack } from '@/src/data/commentsTranslations';
import { AUTHOR_PROFILE, PORTFOLIO_WORKS } from '@/src/data/portfolioData';
import { getArchiveStrings } from '@/src/data/readingArchive';
import { FONT_CSS, PORTRAIT_DIMENSIONS, PORTRAIT_SRC } from '@/src/styles/editorialAssets';
import {
  INITIAL_ADMIN_SHORTCUT_STATE,
  advanceAdminShortcut,
  isEditableEventTarget,
  type AdminShortcutState,
} from '@/src/utils/adminTriggers';
import { optimizeCloudinaryImage } from '@/src/utils/cloudinary';
import {
  deleteExperienceRecordInSupabase,
  fetchExperienceRecordsFromSupabase,
  loadLocalExperienceStore,
  mergeExperienceRecords,
  saveLocalExperienceStore,
  upsertExperienceRecordInSupabase,
  type ExperienceRecordStore,
} from '@/src/utils/experienceRecords';
import type { WorkItem } from '@/src/utils/portfolio';
import { signOutAdmin } from '@/src/utils/supabaseComments';

const CvPage = lazy(() => import('@/src/components/CvPage'));
const GallerySection = lazy(() => import('@/src/components/GallerySection'));
const LocationMapSection = lazy(() => import('@/src/components/LocationMapSection'));
const CommentsSection = lazy(() => import('@/src/components/CommentsSection'));
const PlaylistSection = lazy(() => import('@/src/components/PlaylistSection'));
const ReaderModal = lazy(() => import('@/src/components/ReaderModal'));
const PhosphorCrt404 = lazy(() => import('@/src/components/ui/phosphor-crt-404'));

const shouldSkipSplash = () =>
  typeof window !== 'undefined' && /[?&](capture|autostart)=1/.test(window.location.search);

const isCaptureMode = () =>
  typeof window !== 'undefined' && /[?&]capture=1/.test(window.location.search);

const isCvRoute = () =>
  typeof window !== 'undefined' && /^\/cv\/?$/i.test(window.location.pathname);

const isNotFoundRoute = () => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname || '/';
  return !(p === '/' || /^\/index\.html$/i.test(p) || /^\/cv\/?$/i.test(p));
};

export default function App() {
  const { language, t } = useLocale();
  const { theme } = useThemeMode();
  const signalCopy = useMemo(() => getSignalLostCopy(language), [language]);
  const phosphorColor = theme === 'dark' ? '#ff5c3d' : '#ff4829';
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const commentsLocale = useMemo(() => getCommentsLocalePack(language), [language]);
  const [capture] = useState(isCaptureMode);
  const [skipSplash] = useState(shouldSkipSplash);
  const [showCvPage, setShowCvPage] = useState(isCvRoute);
  const [showNotFound, setShowNotFound] = useState(isNotFoundRoute);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [offlineDismissed, setOfflineDismissed] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [experienceStore, setExperienceStore] = useState<ExperienceRecordStore>(() =>
    loadLocalExperienceStore()
  );

  useEffect(() => {
    if (showCvPage) return;
    let cancelled = false;
    void fetchExperienceRecordsFromSupabase().then((remote) => {
      if (cancelled || !remote) return;
      if (Object.keys(remote.overrides).length > 0 || remote.deletedIds.length > 0) {
        setExperienceStore(remote);
        saveLocalExperienceStore(remote);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [showCvPage]);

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

  const optimizedPortraitSrc = useMemo(
    () => optimizeCloudinaryImage(PORTRAIT_SRC, 1280),
    []
  );

  const heroBooks: EliasBook[] = useMemo(
    () =>
      PORTFOLIO_WORKS.map((w) => {
        const localized = t.books.items[w.id];
        return {
          label: localized?.label ?? w.label,
          title: localized?.title ?? w.title,
          coverLines: localized?.coverLines ?? w.coverLines,
          topics: localized?.topics ?? w.topics,
          art: w.art,
          colors: w.colors,
          chapter: localized?.chapter ?? w.chapter,
          chapterTitle: localized?.chapterTitle ?? w.chapterTitle,
          text: localized?.excerpt ?? w.excerpt,
        };
      }),
    [t]
  );

  useEffect(() => {
    const onPopState = () => {
      setShowCvPage(isCvRoute());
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

  // Hidden desktop admin trigger: hold Shift and press D -> Z within 3 seconds
  useEffect(() => {
    if (showCvPage) return;
    let state: AdminShortcutState = { ...INITIAL_ADMIN_SHORTCUT_STATE };

    const reset = () => {
      state = { ...INITIAL_ADMIN_SHORTCUT_STATE };
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const editable =
        isEditableEventTarget(event.target) || isEditableEventTarget(document.activeElement);

      const result = advanceAdminShortcut(state, {
        key: event.key,
        shiftKey: event.shiftKey,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        metaKey: event.metaKey,
        repeat: event.repeat,
        nowMs: Date.now(),
        isEditableTarget: editable,
      });
      state = result.nextState;

      if (result.triggered && !adminLoginOpen) {
        event.preventDefault();
        setAdminLoginOpen(true);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Shift' || !event.shiftKey) {
        reset();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', reset);
    };
  }, [showCvPage, adminLoginOpen]);

  const handleAdminSignOut = useCallback(() => {
    setIsAdminVerified(false);
    void signOutAdmin();
  }, []);

  const handleViewCv = useCallback(() => {
    if (typeof window !== 'undefined' && !isCvRoute()) {
      const search = window.location.search || '';
      window.history.pushState({ view: 'cv' }, '', `/cv${search}`);
    }
    setMenuOpen(false);
    setModal(null);
    setShowCvPage(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleBackToPortfolio = useCallback(() => {
    if (typeof window !== 'undefined' && isCvRoute()) {
      const search = window.location.search || '';
      window.history.pushState({ view: 'portfolio' }, '', `/${search}`);
    }
    setShowCvPage(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleScrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFooterAction = (label: string, href?: string) => {
    const key = label.toLowerCase();
    if (key === t.footer.privacy.toLowerCase() || key === 'privacy') {
      setModal({
        type: 'info',
        title: archive.footer.privacyTitle,
        subtitle: archive.footer.privacySubtitle,
        paragraphs: [...archive.footer.privacyParagraphs],
      });
      return;
    }
    if (key === t.footer.terms.toLowerCase() || key === 'terms') {
      setModal({
        type: 'info',
        title: archive.footer.termsTitle,
        subtitle: archive.footer.termsSubtitle,
        paragraphs: [...archive.footer.termsParagraphs],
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
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const offlineOverlay = isOffline && !offlineDismissed ? (
    <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-label={signalCopy.eyebrowOffline}>
      <Suspense fallback={<div className="min-h-screen bg-[#0c0d11]" />}>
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

  if (showNotFound) {
    return (
      <SignalLostErrorBoundary phosphor={phosphorColor}>
        <Suspense fallback={<div className="min-h-screen bg-[#0c0d11]" />}>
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
        <style>{FONT_CSS}</style>
        {offlineOverlay}
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg-page)]" />}>
          <CvPage onBackToPortfolio={handleBackToPortfolio} />
        </Suspense>
      </SignalLostErrorBoundary>
    );
  }

  return (
    <SignalLostErrorBoundary phosphor={phosphorColor}>
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-ink)]">
      <style>{FONT_CSS}</style>
      {offlineOverlay}

      {/* Sterling Gate GSAP Kinetic Fullscreen Navigation Drawer */}
      <SterlingGateKineticNavigation
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        email={AUTHOR_PROFILE.email}
        phone={AUTHOR_PROFILE.phone}
        fullName={AUTHOR_PROFILE.fullName}
        onViewCv={handleViewCv}
      />

      <main id="top">
        <Elias
          reducedMotion={capture ? true : undefined}
          skipSplash={skipSplash}
          menuOpen={menuOpen}
          onMenuOpen={() => setMenuOpen((prev) => !prev)}
          brand={{ name: AUTHOR_PROFILE.firstName, href: '#top' }}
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
          navStatus={{ label: t.nav.statusLabel, detail: t.nav.statusDetail }}
          name={{ first: AUTHOR_PROFILE.firstName, last: AUTHOR_PROFILE.lastName }}
          intro={{
            roles: t.hero.roles,
            headline: t.hero.headline,
            description: t.hero.description,
          }}
          portrait={{
            src: optimizedPortraitSrc,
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
            counter: t.hero.letterCounter,
          }}
          socialLinks={[
            { label: 'LinkedIn', href: AUTHOR_PROFILE.linkedinUrl },
            { label: 'GitHub', href: AUTHOR_PROFILE.githubUrl },
            { label: 'ORCID', href: AUTHOR_PROFILE.orcidUrl },
          ]}
        />

        <AboutSection onViewCv={handleViewCv} />
        <EducationSection onSelectMilestone={(milestone) => setModal({ type: 'education', milestone })} />
        <BooksSection
          onSelectWork={(work) => setModal({ type: 'work', work })}
          onSelectProject={(project) => setModal({ type: 'project', project })}
          experienceWorks={experienceWorks}
          overriddenExperienceIds={overriddenExperienceIds}
          isAdminVerified={isAdminVerified}
          onSaveExperienceWork={handleSaveExperienceWork}
          onDeleteExperienceWork={handleDeleteExperienceWork}
        />
        <CertificatesSection
          onSelectCertificate={(certificate) => setModal({ type: 'credential', certificate })}
        />
        <Suspense fallback={<div className="min-h-[380px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
          <GallerySection
            isModalOpen={modal?.type === 'gallery'}
            onSelectPlate={(index) => setModal({ type: 'gallery', index })}
          />
        </Suspense>
        <JournalSection
          onSelectEssay={(essay) => setModal({ type: 'essay', essay })}
          onSelectBerkshire={(letter) => setModal({ type: 'berkshire', letter })}
        />
        <Suspense fallback={<div className="min-h-[320px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
          <LocationMapSection />
        </Suspense>
        <ContactSection
          email={AUTHOR_PROFILE.email}
          phone={AUTHOR_PROFILE.phone}
          onViewCv={handleViewCv}
        />
        <Suspense fallback={<div className="min-h-[280px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
          <CommentsSection
            isAdminVerified={isAdminVerified}
            adminLoginOpen={adminLoginOpen}
            onAdminSignOut={handleAdminSignOut}
          />
        </Suspense>
        <Suspense fallback={<div className="min-h-[420px] border-t border-[var(--border-line)] bg-[var(--bg-page)]" />}>
          <PlaylistSection />
        </Suspense>
      </main>

      <PushpinTearFooter
        brand="zainproject."
        name={AUTHOR_PROFILE.fullName.toLowerCase()}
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
        email={AUTHOR_PROFILE.email}
        newsletter={{
          label: t.footer.newsletterLabel,
          placeholder: archive.footer.newsletterPlaceholder,
        }}
        status={{ label: t.footer.statusLabel, href: '#contact' }}
        mark="DAFFA · ME"
        timeZone="Asia/Jakarta"
        timeLabel="WIB"
        socials={[
          { icon: 'linkedin', label: 'LinkedIn', href: AUTHOR_PROFILE.linkedinUrl },
          { icon: 'github', label: 'GitHub', href: AUTHOR_PROFILE.githubUrl },
          { icon: 'globe', label: 'ORCID', href: AUTHOR_PROFILE.orcidUrl },
        ]}
        columns={[
          {
            title: archive.footer.indexHeading,
            links: [
              { label: t.nav.about, href: '#about' },
              { label: t.nav.education, href: '#education' },
              { label: t.nav.works, href: '#books' },
            ],
            cta: { label: archive.footer.certsCta, href: '#certificates' },
          },
          {
            title: archive.footer.archiveHeading,
            links: [
              { label: t.nav.gallery, href: '#gallery' },
              { label: archive.menuLabel, href: '#journal' },
              { label: t.nav.location, href: '#location' },
            ],
            cta: { label: archive.footer.writeCta, href: '#contact' },
          },
        ]}
        sideLinks={[
          { icon: 'shield', label: t.footer.privacy, href: '#privacy' },
          { icon: 'doc', label: t.footer.terms, href: '#terms' },
        ]}
        chat={{ label: t.footer.sayHi, href: '#contact' }}
        copyright={`© 2026 ${AUTHOR_PROFILE.fullName}`}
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
          setAdminLoginOpen(true);
        }}
        onLinkAction={handleFooterAction}
      />

      <VisitorStatsPanel
        isOpen={statsOpen}
        onClose={() => setStatsOpen(false)}
      />

      <AdminLoginDialog
        isOpen={adminLoginOpen}
        copy={commentsLocale}
        onClose={() => setAdminLoginOpen(false)}
        onSuccess={() => setIsAdminVerified(true)}
      />

      {modal && (
        <Suspense fallback={null}>
          <ReaderModal
            modal={modal}
            onClose={() => setModal(null)}
            overriddenExperienceIds={overriddenExperienceIds}
            onNavigateGallery={(nextIndex) => setModal({ type: 'gallery', index: nextIndex })}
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
