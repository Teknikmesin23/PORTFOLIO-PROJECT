import { useCallback, useEffect, useMemo, useState } from 'react';
import AboutSection from '@/src/components/AboutSection';
import BooksSection from '@/src/components/BooksSection';
import CertificatesSection from '@/src/components/CertificatesSection';
import CommentsSection from '@/src/components/CommentsSection';
import ContactSection from '@/src/components/ContactSection';
import CvPage from '@/src/components/CvPage';
import EducationSection from '@/src/components/EducationSection';
import GallerySection from '@/src/components/GallerySection';
import JournalSection from '@/src/components/JournalSection';
import LocationMapSection from '@/src/components/LocationMapSection';
import ReaderModal, { type ModalState } from '@/src/components/ReaderModal';
import Elias, { type EliasBook } from '@/src/components/ui/elias-author-hero';
import PushpinTearFooter from '@/src/components/ui/pushpin-tear-footer';
import SterlingGateKineticNavigation from '@/src/components/ui/sterling-gate-kinetic-navigation';
import { usePreferences } from '@/src/context/PreferencesContext';
import { AUTHOR_PROFILE, PORTFOLIO_WORKS } from '@/src/data/portfolioData';
import { getArchiveStrings } from '@/src/data/readingArchive';
import { FONT_CSS, PORTRAIT_DIMENSIONS, PORTRAIT_SRC } from '@/src/styles/editorialAssets';

const shouldSkipSplash = () =>
  typeof window !== 'undefined' && /[?&](capture|autostart)=1/.test(window.location.search);

const isCaptureMode = () =>
  typeof window !== 'undefined' && /[?&]capture=1/.test(window.location.search);

const isCvRoute = () =>
  typeof window !== 'undefined' && /^\/cv\/?$/i.test(window.location.pathname);

export default function App() {
  const { theme, language, t } = usePreferences();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const [capture] = useState(isCaptureMode);
  const [skipSplash] = useState(shouldSkipSplash);
  const [showCvPage, setShowCvPage] = useState(isCvRoute);
  const [modal, setModal] = useState<ModalState>(null);
  const [menuOpen, setMenuOpen] = useState(false);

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
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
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

  if (showCvPage) {
    return (
      <>
        <style>{FONT_CSS}</style>
        <CvPage onBackToPortfolio={handleBackToPortfolio} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-ink)] transition-colors duration-300">
      <style>{FONT_CSS}</style>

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
            src: PORTRAIT_SRC,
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
        />
        <CertificatesSection
          onSelectCertificate={(certificate) => setModal({ type: 'credential', certificate })}
        />
        <GallerySection
          isModalOpen={modal?.type === 'gallery'}
          onSelectPlate={(index) => setModal({ type: 'gallery', index })}
        />
        <JournalSection
          onSelectEssay={(essay) => setModal({ type: 'essay', essay })}
          onSelectBerkshire={(letter) => setModal({ type: 'berkshire', letter })}
        />
        <LocationMapSection />
        <ContactSection
          email={AUTHOR_PROFILE.email}
          phone={AUTHOR_PROFILE.phone}
          onViewCv={handleViewCv}
        />
        <CommentsSection />
      </main>

      <PushpinTearFooter
        brand="ZainProject."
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
        sheet={theme === 'dark' ? '#e5492c' : '#ff4829'}
        paper={theme === 'dark' ? '#16181d' : '#f6f4ef'}
        sheetInk="#ffffff"
        paperInk={theme === 'dark' ? '#f3f1ed' : '#141210'}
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
        onLinkAction={handleFooterAction}
      />

      <ReaderModal
        modal={modal}
        onClose={() => setModal(null)}
        onNavigateGallery={(nextIndex) => setModal({ type: 'gallery', index: nextIndex })}
        onNavigateBerkshire={(nextLetter) => setModal({ type: 'berkshire', letter: nextLetter })}
        onNavigateCertificate={(nextCertificate) =>
          setModal({ type: 'credential', certificate: nextCertificate })
        }
        onNavigateProject={(nextProject) => setModal({ type: 'project', project: nextProject })}
      />
    </div>
  );
}
