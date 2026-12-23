import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ExternalLink, FileText, Mail, MessageCircle, Search, X, Globe } from 'lucide-react';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { useLocale } from '@/src/context/PreferencesContext';
import {
  filterCountryOptions,
  getCountryDisplayName,
  getCountryOptions
} from '@/src/data/countries';
import { AUTHOR_PROFILE } from '@/src/data/portfolioData';
import { TRANSLATIONS } from '@/src/data/translations';
import {
  buildComposedFormDrafts,
  buildMailtoUrl,
  buildWhatsAppUrl,
  resolveTemplateLanguageByCountry,
  stripPhoneSpaces,
  validateContactForm,
  type ContactFormErrors
} from '@/src/utils/portfolio';

interface ContactSectionProps {
  email: string;
  phone: string;
  preselectedScope?: string | null;
  onViewCv: () => void;
}

type DirectChannel = 'email' | 'phone';

function CountryFlag({ code, sources, lazy = true }: { code: string; sources: Record<string, string> | null; lazy?: boolean }) {
  const src = sources?.[`/node_modules/flag-icons/flags/4x3/${code.toLowerCase()}.svg`];
  if (!src) return <Globe aria-hidden="true" className="ea-country-flag text-[var(--text-muted)]" />;
  return <img src={src} alt="" aria-hidden="true" loading={lazy ? 'lazy' : 'eager'} decoding="async" className="ea-country-flag" />;
}

const LONG_PRESS_MS = 600;
const MOVE_CANCEL_PX = 8;

interface ActivePressState {
  channel: DirectChannel;
  value: string;
  element: HTMLAnchorElement;
  startX: number;
  startY: number;
  startScrollY: number;
  timerId: number;
  thresholdReached: boolean;
}

export default function ContactSection({
  email,
  phone,
  preselectedScope,
  onViewCv
}: ContactSectionProps) {
  const { language, t } = useLocale();
  const managed=usePortfolioManagement();
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [countryFlags, setCountryFlags] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    if ((!countryDropdownOpen && !countryCode) || countryFlags) return;
    let active = true;
    void import('@/src/components/ui/countryFlagAssets').then(({ COUNTRY_FLAG_URLS }) => { if (active) setCountryFlags(COUNTRY_FLAG_URLS); }).catch(() => {});
    return () => { active = false; };
  }, [countryDropdownOpen, countryCode, countryFlags]);
  const [highlightedCountryIdx, setHighlightedCountryIdx] = useState(0);
  const [topicIndex, setTopicIndex] = useState(0);
  const [activeTrackId, setActiveTrackId] = useState(t.contact.collabTracks[0].id);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});

  // Editable composed draft preview state (null = form view)
  const [previewOpen, setPreviewOpen] = useState(false);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftEmailBody, setDraftEmailBody] = useState('');
  const [draftWhatsappBody, setDraftWhatsappBody] = useState('');

  // Long-press feedback & toast state
  const [holdingChannel, setHoldingChannel] = useState<DirectChannel | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string; isError?: boolean } | null>(null);

  const pressRef = useRef<ActivePressState | null>(null);
  const suppressClickRef = useRef<{ channel: DirectChannel; until: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const countryContainerRef = useRef<HTMLDivElement | null>(null);
  const countrySearchInputRef = useRef<HTMLInputElement | null>(null);
  const countryTriggerRef = useRef<HTMLButtonElement | null>(null);
  const countryListRef = useRef<HTMLUListElement | null>(null);

  const topic = t.contact.topics[topicIndex] ?? t.contact.topics[0];

  const allCountries = useMemo(() => getCountryOptions(language), [language]);
  const filteredCountries = useMemo(
    () => filterCountryOptions(allCountries, countrySearch),
    [allCountries, countrySearch]
  );
  const selectedCountryName = useMemo(
    () => getCountryDisplayName(countryCode, language),
    [countryCode, language]
  );

  useEffect(() => {
    setHighlightedCountryIdx(0);
    if (countryListRef.current) countryListRef.current.scrollTop = 0;
  }, [countrySearch, countryDropdownOpen]);

  useEffect(() => {
    if (!countryDropdownOpen) return;
    const handleOutsideClick = (e: globalThis.MouseEvent) => {
      if (
        countryContainerRef.current &&
        !countryContainerRef.current.contains(e.target as Node)
      ) {
        setCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    const frameId = window.requestAnimationFrame(() => {
      countrySearchInputRef.current?.focus();
    });
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.cancelAnimationFrame(frameId);
    };
  }, [countryDropdownOpen]);

  // Apply preselected scope when user clicks "Discuss Collaboration" from Mechanical Lab
  useEffect(() => {
    if (!preselectedScope) return;
    setPreviewOpen(false);
    setMessage((prev) =>
      prev.trim().length > 0 ? prev : preselectedScope
    );
  }, [preselectedScope]);

  const showToast = useCallback((text: string, isError = false) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, isError });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  const selectLinkTextForManualCopy = (anchor: HTMLAnchorElement) => {
    try {
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(anchor);
      selection.removeAllRanges();
      selection.addRange(range);
      anchor.focus();
    } catch {
      // Ignore selection restrictions
    }
  };

  const attemptCopy = useCallback(
    async (channel: DirectChannel, rawValue: string, anchor: HTMLAnchorElement) => {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(rawValue);
        } else {
          // Fallback only if clipboard API is missing; still verifies return boolean
          const textarea = document.createElement('textarea');
          textarea.value = rawValue;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(textarea);
          if (!ok) {
            throw new Error('Clipboard copy failed');
          }
        }
        showToast(channel === 'email' ? t.contact.emailCopied : t.contact.phoneCopied, false);
      } catch {
        selectLinkTextForManualCopy(anchor);
        showToast(t.contact.copyFailed, true);
      }
    },
    [showToast, t.contact.copyFailed, t.contact.emailCopied, t.contact.phoneCopied]
  );

  const cancelActivePress = useCallback(() => {
    const active = pressRef.current;
    if (!active) return;
    window.clearTimeout(active.timerId);
    pressRef.current = null;
    setHoldingChannel(null);
  }, []);

  // Cancel any active long-press immediately if user scrolls
  useEffect(() => {
    const handleScroll = () => {
      const active = pressRef.current;
      if (!active) return;
      if (Math.abs(window.scrollY - active.startScrollY) > 1) {
        cancelActivePress();
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelActivePress();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [cancelActivePress]);

  const handleDirectPointerDown = (
    channel: DirectChannel,
    copyValue: string,
    event: PointerEvent<HTMLAnchorElement>
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    cancelActivePress();
    const anchor = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    const startScrollY = window.scrollY;

    const timerId = window.setTimeout(() => {
      if (pressRef.current && pressRef.current.channel === channel) {
        pressRef.current.thresholdReached = true;
        setHoldingChannel(channel);
      }
    }, LONG_PRESS_MS);

    pressRef.current = {
      channel,
      value: copyValue,
      element: anchor,
      startX,
      startY,
      startScrollY,
      timerId,
      thresholdReached: false
    };
  };

  const handleDirectPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const active = pressRef.current;
    if (!active) return;
    if (Math.abs(window.scrollY - active.startScrollY) > 1) {
      cancelActivePress();
      return;
    }
    const distance = Math.hypot(event.clientX - active.startX, event.clientY - active.startY);
    if (distance > MOVE_CANCEL_PX) {
      cancelActivePress();
    }
  };

  const handleDirectPointerUp = (
    channel: DirectChannel,
    event: PointerEvent<HTMLAnchorElement>
  ) => {
    const active = pressRef.current;
    if (!active || active.channel !== channel) return;

    const { thresholdReached, value, element } = active;
    cancelActivePress();

    if (thresholdReached) {
      event.preventDefault();
      suppressClickRef.current = { channel, until: Date.now() + 900 };
      void attemptCopy(channel, value, element);
    }
  };

  const handleDirectClick = (channel: DirectChannel, event: MouseEvent<HTMLAnchorElement>) => {
    const suppressed = suppressClickRef.current;
    if (suppressed && suppressed.channel === channel && Date.now() <= suppressed.until) {
      event.preventDefault();
      suppressClickRef.current = null;
    }
  };

  const handleDirectContextMenu = (
    channel: DirectChannel,
    event: MouseEvent<HTMLAnchorElement>
  ) => {
    const active = pressRef.current;
    const suppressed = suppressClickRef.current;
    if (
      (active && active.channel === channel) ||
      (suppressed && suppressed.channel === channel && Date.now() <= suppressed.until)
    ) {
      event.preventDefault();
    }
  };

  const handleDirectKeyDown = (
    channel: DirectChannel,
    copyValue: string,
    event: KeyboardEvent<HTMLAnchorElement>
  ) => {
    if ((event.key === 'c' || event.key === 'C') && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      void attemptCopy(channel, copyValue, event.currentTarget);
    }
  };

  const directEmailUrl = buildMailtoUrl(
    email,
    t.contact.directEmailSubject,
    t.contact.directEmailBody
  );
  const directWhatsappUrl = buildWhatsAppUrl(phone, t.contact.directWhatsappBody);
  const phoneCopyValue = stripPhoneSpaces(phone);

  const handleTrackPick = (trackId: string, label: string) => {
    setActiveTrackId(trackId);
    const matchedIdx = t.contact.topics.findIndex((item) =>
      item.toLowerCase().includes(label.split(' ')[0].toLowerCase())
    );
    setTopicIndex(matchedIdx >= 0 ? matchedIdx : 0);
  };

  const handleSelectCountry = (code: string) => {
    setCountryCode(code);
    setCountryDropdownOpen(false);
    setCountrySearch('');
    if (errors.countryCode) {
      setErrors((prev) => ({ ...prev, countryCode: undefined }));
    }
    window.requestAnimationFrame(() => {
      countryTriggerRef.current?.focus();
    });
  };

  const highlightCountry = (index: number) => {
    setHighlightedCountryIdx(index);
    const list = countryListRef.current;
    const row = list?.children.item(index);
    if (!list || !row) return;
    const bounds = list.getBoundingClientRect();
    const item = row.getBoundingClientRect();
    if (item.top < bounds.top) list.scrollTop -= bounds.top - item.top;
    else if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom;
  };

  const handleCountryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setCountryDropdownOpen(false);
      countryTriggerRef.current?.focus();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      highlightCountry(filteredCountries.length === 0 ? 0 : Math.min(highlightedCountryIdx + 1, filteredCountries.length - 1));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlightCountry(Math.max(highlightedCountryIdx - 1, 0));
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const target = filteredCountries[highlightedCountryIdx];
      if (target) {
        handleSelectCountry(target.code);
      }
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validateContactForm(
      {
        name,
        email: senderEmail,
        countryCode,
        topic,
        message
      },
      { requireCountry: true }
    );
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const templateLang = resolveTemplateLanguageByCountry(countryCode);
    const targetContact = TRANSLATIONS[templateLang].contact;
    const resolvedTopic = targetContact.topics[topicIndex] ?? topic;

    const drafts = buildComposedFormDrafts(
      { name, email: senderEmail, countryCode, topic: resolvedTopic, message },
      targetContact.templates
    );
    setDraftSubject(drafts.subject);
    setDraftEmailBody(drafts.emailBody);
    setDraftWhatsappBody(drafts.whatsappBody);
    setPreviewOpen(true);
  };

  const socialItems = managed.entries('socials', [
    {
      id: 'whatsapp',
      label: t.contact.socialLabels.whatsapp,
      href: directWhatsappUrl,
      iconSrc: '/icons/whatsapp.svg',
      invertInDark: false
    },
    {
      id: 'github',
      label: t.contact.socialLabels.github,
      href: managed.field('biography','profile','githubUrl',AUTHOR_PROFILE.githubUrl),
      iconSrc: '/icons/github.svg',
      invertInDark: true
    },
    {
      id: 'orcid',
      label: t.contact.socialLabels.orcid,
      href: managed.field('biography','profile','orcidUrl',AUTHOR_PROFILE.orcidUrl),
      iconSrc: '/icons/orcid.svg',
      invertInDark: false
    },
    {
      id: 'linkedin',
      label: t.contact.socialLabels.linkedin,
      href: managed.field('biography','profile','linkedinUrl',AUTHOR_PROFILE.linkedinUrl),
      iconSrc: '/icons/linkedin.svg',
      invertInDark: false
    },
    {
      id: 'instagram',
      label: t.contact.socialLabels.instagram,
      href: managed.field('biography','profile','instagramUrl',AUTHOR_PROFILE.instagramUrl),
      iconSrc: '/icons/instagram.svg',
      invertInDark: false
    }
  ], item=>item.id).filter(item=>item.href);

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-muted)]/65 py-20 text-[var(--text-ink)] lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-ea-mono mb-4 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
                {t.contact.eyebrow}
              </p>
              <h2
                id="contact-heading"
                className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[54px]"
              >
                {t.contact.heading}
              </h2>
              <div className="my-7 h-[2px] w-14 bg-[var(--accent)]" aria-hidden="true" />
              <p
                data-testid="contact-lead"
                className="max-w-lg text-[15.5px] leading-[1.65] font-light text-[var(--text-ink)]/82"
              >
                {t.contact.lead}
              </p>

              {/* Collaboration Tracks */}
              <div className="mt-8">
                <p className="font-ea-mono mb-3 text-[10.5px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
                  {t.contact.collabEyebrow}
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:auto-rows-fr">
                  {t.contact.collabTracks.map((track) => {
                    const selected = activeTrackId === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => handleTrackPick(track.id, track.label)}
                        className={`flex h-full flex-col justify-between rounded-[16px] p-3.5 text-left transition-[border-color,box-shadow,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                          selected
                            ? 'liquid-glass-card-accent'
                            : 'liquid-glass-subcard'
                        }`}
                      >
                        <p className="text-[12.5px] font-semibold text-[var(--text-ink)]">
                          {track.label}
                        </p>
                        <p className="mt-1 text-[11px] font-light text-[var(--text-muted)]">
                          {track.scope}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Direct Channels & Social Links */}
            <div className="mt-10 space-y-5 border-t border-[var(--border-line)] pt-6">
              <div>
                <p className="font-ea-mono text-[10.5px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
                  {t.contact.directEmailLabel}
                </p>
                <div className="mt-1.5">
                  <a
                    href={directEmailUrl}
                    data-testid="direct-email-link"
                    onPointerDown={(e) => handleDirectPointerDown('email', email, e)}
                    onPointerMove={handleDirectPointerMove}
                    onPointerUp={(e) => handleDirectPointerUp('email', e)}
                    onPointerCancel={cancelActivePress}
                    onPointerLeave={cancelActivePress}
                    onClick={(e) => handleDirectClick('email', e)}
                    onContextMenu={(e) => handleDirectContextMenu('email', e)}
                    onKeyDown={(e) => handleDirectKeyDown('email', email, e)}
                    className={`font-ea-mono inline-block touch-pan-y select-text rounded-sm text-[15px] underline decoration-[var(--accent)] underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)] ${
                      holdingChannel === 'email'
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-ink)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div>
                <p className="font-ea-mono text-[10.5px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
                  {t.contact.directPhoneLabel}
                </p>
                <div className="mt-1.5">
                  <a
                    href={directWhatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="direct-phone-link"
                    onPointerDown={(e) => handleDirectPointerDown('phone', phoneCopyValue, e)}
                    onPointerMove={handleDirectPointerMove}
                    onPointerUp={(e) => handleDirectPointerUp('phone', e)}
                    onPointerCancel={cancelActivePress}
                    onPointerLeave={cancelActivePress}
                    onClick={(e) => handleDirectClick('phone', e)}
                    onContextMenu={(e) => handleDirectContextMenu('phone', e)}
                    onKeyDown={(e) => handleDirectKeyDown('phone', phoneCopyValue, e)}
                    className={`font-ea-mono inline-block touch-pan-y select-text rounded-sm text-[15px] tabular-nums underline decoration-[var(--accent)] underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)] ${
                      holdingChannel === 'phone'
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-ink)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex min-h-[24px] flex-wrap items-center justify-between gap-2">
                <p className="font-ea-mono text-[10.5px] tracking-[0.06em] text-[var(--text-muted)]">
                  {t.contact.directHint}
                </p>
                {toast && (
                  <span
                    key={toast.id}
                    role="status"
                    aria-live="polite"
                    data-testid="direct-copy-toast"
                    className={`font-ea-mono inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-medium ${
                      toast.isError
                        ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                        : 'liquid-glass-pill-btn text-[var(--text-ink)]'
                    }`}
                  >
                    {toast.text}
                  </span>
                )}
              </div>

              {/* 5 Social SVG Logos + Separate View CV Button */}
              <div className="border-t border-[var(--border-line)] pt-5">
                <p className="font-ea-mono mb-3 text-[10.5px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
                  {t.contact.professionalLinksLabel}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <nav aria-label={t.contact.professionalLinksLabel} className="flex items-center gap-2">
                    {socialItems.map((item) => (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        data-testid={`contact-${item.id}-link`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[var(--text-ink)]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        {item.iconSrc ? <img
                          src={item.iconSrc}
                          alt=""
                          aria-hidden="true"
                          loading={managed.row('socials',item.id)?.metadata.iconSrc?'lazy':undefined}
                          className={`h-6 w-6 object-contain ${item.invertInDark&&!managed.row('socials',item.id)?.metadata.iconSrc ? 'dark:invert' : ''}`}
                        /> : <Globe className="h-6 w-6" aria-hidden="true"/>}
                      </a>
                    ))}
                  </nav>

                  <button
                    type="button"
                    data-testid="contact-view-cv"
                    onClick={onViewCv}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[var(--bg-page)] uppercase shadow-[0_10px_22px_-12px_rgba(20,18,16,0.45)] transition-colors hover:bg-[var(--accent-btn)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {t.contact.viewCv}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="liquid-glass-card relative flex h-full flex-col justify-between rounded-[26px] p-6 sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-5 right-5 grid h-16 w-16 rotate-12 place-items-center rounded-full border-2 border-[var(--accent)] text-center text-[8.5px] leading-tight font-bold tracking-[0.14em] text-[var(--accent)] uppercase opacity-75 sm:top-7 sm:right-7 sm:h-20 sm:w-20 sm:text-[9.5px]"
              >
                R&amp;D Desk
              </div>

              {previewOpen ? (
                <div className="flex h-full flex-col justify-between space-y-6" data-testid="contact-draft-preview">
                  <div>
                    <p className="font-ea-mono pr-20 text-[11px] font-medium tracking-[0.22em] text-[var(--accent-text)] uppercase">
                      {t.contact.previewEyebrow}
                    </p>
                    <h3 className="font-ea-display mt-2.5 pr-16 text-2xl leading-tight font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-3xl">
                      {t.contact.previewHeading}
                    </h3>

                    <div className="mt-6 space-y-4">
                      <div>
                        <label
                          htmlFor="draft-subject"
                          className="font-ea-mono block text-[10.5px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                        >
                          {t.contact.previewSubjectLabel}
                        </label>
                        <input
                          id="draft-subject"
                          type="text"
                          value={draftSubject}
                          onChange={(e) => setDraftSubject(e.target.value)}
                          className="liquid-glass-well font-ea-mono mt-1.5 w-full rounded-[12px] px-3.5 py-2 text-[14px] text-[var(--text-ink)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="draft-email-body"
                          className="font-ea-mono block text-[10.5px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                        >
                          {t.contact.previewEmailBodyLabel}
                        </label>
                        <textarea
                          id="draft-email-body"
                          rows={10}
                          value={draftEmailBody}
                          onChange={(e) => setDraftEmailBody(e.target.value)}
                          className="liquid-glass-well font-ea-mono mt-1.5 w-full resize-y rounded-[12px] px-3.5 py-2.5 text-[13.5px] leading-[1.6] text-[var(--text-ink)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="draft-whatsapp-body"
                          className="font-ea-mono block text-[10.5px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                        >
                          {t.contact.previewWhatsappBodyLabel}
                        </label>
                        <textarea
                          id="draft-whatsapp-body"
                          rows={5}
                          value={draftWhatsappBody}
                          onChange={(e) => setDraftWhatsappBody(e.target.value)}
                          className="liquid-glass-well font-ea-mono mt-1.5 w-full resize-y rounded-[12px] px-3.5 py-2.5 text-[13.5px] leading-[1.6] text-[var(--text-ink)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] pt-5">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      className="liquid-glass-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      {t.contact.editForm}
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={buildMailtoUrl(email, draftSubject, draftEmailBody)}
                        data-testid="preview-open-email"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--text-ink)] bg-[var(--text-ink)] px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[var(--bg-page)] uppercase transition-colors hover:border-[var(--accent-btn)] hover:bg-[var(--accent-btn)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {t.contact.openEmailApp}
                        <ExternalLink className="h-3 w-3" />
                      </a>

                      <a
                        href={buildWhatsAppUrl(phone, draftWhatsappBody)}
                        target="_blank"
                        rel="noreferrer"
                        data-testid="preview-open-whatsapp"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-btn)] bg-[var(--accent-btn)] px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase shadow-[0_10px_24px_-12px_rgba(255,72,41,0.65)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        {t.contact.openWhatsAppApp}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    <div>
                      <p className="font-ea-mono pr-20 text-[11px] font-semibold tracking-[0.22em] text-[var(--text-muted)] uppercase">
                        {t.contact.sheetTitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                        >
                          {t.contact.nameLabel}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          placeholder={t.contact.namePlaceholder}
                          className="font-ea-mono mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-2 text-[15px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/55 focus:border-[var(--accent)] focus:outline-none"
                        />
                        {errors.name && (
                          <p role="alert" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                            {t.contact.validationName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                        >
                          {t.contact.emailLabel}{' '}
                          <span className="font-normal tracking-[0.06em] text-[var(--text-muted)]/75 normal-case">
                            ({t.contact.optionalBadge})
                          </span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={senderEmail}
                          onChange={(e) => {
                            setSenderEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          placeholder="name@company.com"
                          className="font-ea-mono mt-2 w-full border-b border-[var(--border-strong)] bg-transparent py-2 text-[15px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/55 focus:border-[var(--accent)] focus:outline-none"
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                            {t.contact.validationEmail}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Country / Location Searchable Combobox */}
                    <div ref={countryContainerRef} className="relative">
                      <label
                        htmlFor="contact-country"
                        className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                      >
                        {t.contact.countryLabel}
                      </label>

                      <div className="relative mt-2">
                        <button
                          ref={countryTriggerRef}
                          id="contact-country"
                          type="button"
                          role="combobox"
                          aria-haspopup="listbox"
                          aria-expanded={countryDropdownOpen}
                          aria-controls="contact-country-listbox"
                          data-testid="contact-country-trigger"
                          onClick={() => setCountryDropdownOpen((prev) => !prev)}
                          className={`font-ea-mono flex w-full items-center justify-between gap-2 border-b bg-transparent py-2 pr-1 text-left text-[15px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                            countryDropdownOpen
                              ? 'border-[var(--accent)]'
                              : 'border-[var(--border-strong)] hover:border-[var(--accent)]'
                          }`}
                        >
                          <span
                            className={`flex min-w-0 items-center gap-2 ${
                              selectedCountryName
                                ? 'text-[var(--text-ink)]'
                                : 'text-[var(--text-muted)]/60'
                            }`}
                          >
                            {selectedCountryName && <CountryFlag code={countryCode} sources={countryFlags} lazy={false} />}
                            <span className="truncate">{selectedCountryName
                              ? `${selectedCountryName} (${countryCode})`
                              : t.contact.countryPlaceholder}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5 text-[var(--text-muted)]">
                            {countryCode && (
                              <span
                                role="button"
                                tabIndex={0}
                                aria-label="Clear country"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCountryCode('');
                                  setCountrySearch('');
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setCountryCode('');
                                    setCountrySearch('');
                                  }
                                }}
                                className="rounded p-0.5 hover:bg-[var(--text-ink)]/10 hover:text-[var(--text-ink)]"
                              >
                                <X className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                countryDropdownOpen ? 'rotate-180 text-[var(--accent)]' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </span>
                        </button>

                        {countryDropdownOpen && (
                          <div className="liquid-glass-card ea-country-dropdown absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-[16px]">
                            <div className="flex items-center gap-2 border-b border-[var(--border-line)] px-3 py-2">
                              <Search
                                className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                                aria-hidden="true"
                              />
                              <input
                                ref={countrySearchInputRef}
                                type="text"
                                data-testid="contact-country-search"
                                value={countrySearch}
                                onChange={(e) => setCountrySearch(e.target.value)}
                                onKeyDown={handleCountryKeyDown}
                                placeholder={t.contact.countrySearchPlaceholder}
                                aria-label={t.contact.countrySearchPlaceholder}
                                className="font-ea-mono w-full bg-transparent text-[13.5px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/60 focus:outline-none"
                              />
                            </div>
                            <ul
                              ref={countryListRef}
                              id="contact-country-listbox"
                              role="listbox"
                              aria-label={t.contact.countryLabel}
                              className="max-h-56 overflow-y-auto py-1 ea-country-list"
                            >
                              {filteredCountries.length === 0 ? (
                                <li className="font-ea-mono px-3 py-2.5 text-[12.5px] text-[var(--text-muted)]">
                                  {t.contact.countryNoMatch}
                                </li>
                              ) : (
                                filteredCountries.map((country, idx) => {
                                  const isSelected = country.code === countryCode;
                                  const isHighlighted = idx === highlightedCountryIdx;
                                  return (
                                    <li key={country.code} role="option" aria-selected={isSelected}>
                                      <button
                                        type="button"
                                        data-testid={`contact-country-option-${country.code}`}
                                        onMouseEnter={() => setHighlightedCountryIdx(idx)}
                                        onClick={() => handleSelectCountry(country.code)}
                                        className={`font-ea-mono flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-[13px] transition-colors ${
                                          isSelected
                                            ? 'bg-[var(--accent)]/15 font-semibold text-[var(--accent)]'
                                            : isHighlighted
                                              ? 'bg-[var(--text-ink)]/8 text-[var(--text-ink)]'
                                              : 'text-[var(--text-ink)]/88 hover:bg-[var(--text-ink)]/6'
                                        }`}
                                      >
                                        <span className="flex min-w-0 items-center gap-2.5"><CountryFlag code={country.code} sources={countryFlags} /><span className="min-w-0 truncate">{country.name}</span></span>
                                        <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                                          {country.code}
                                        </span>
                                      </button>
                                    </li>
                                  );
                                })
                              )}
                            </ul>
                          </div>
                        )}
                      </div>

                      {errors.countryCode && (
                        <p role="alert" data-testid="contact-country-error" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                          {t.contact.validationCountry}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase">
                        {t.contact.topicLabel}
                      </span>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {t.contact.topics.map((item, idx) => {
                          const selected = topicIndex === idx;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setTopicIndex(idx)}
                              className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                                selected
                                  ? 'bg-[var(--text-ink)] text-[var(--bg-page)] shadow-[0_8px_18px_-10px_rgba(20,18,16,0.45)]'
                                  : 'liquid-glass-pill-btn text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="font-ea-mono block text-[11px] font-medium tracking-[0.16em] text-[var(--text-muted)] uppercase"
                      >
                        {t.contact.messageLabel}
                      </label>
                      <p className="mt-1 text-[12px] font-light text-[var(--text-muted)]">
                        {t.contact.messageHelper}
                      </p>
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                        }}
                        placeholder={t.contact.messagePlaceholder}
                        className="font-ea-mono mt-2 w-full resize-none border-b border-[var(--border-strong)] bg-transparent py-2 text-[15px] leading-[1.65] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/55 focus:border-[var(--accent)] focus:outline-none"
                      />
                      {errors.message && (
                        <p role="alert" className="mt-1.5 text-[12px] font-medium text-[var(--accent)]">
                          {t.contact.validationMessage}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="font-ea-mono text-[11px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                      {t.contact.avgReply}
                    </span>
                    <button type="submit" data-testid="contact-submit-btn" className="ea-cta">
                      <span className="ea-cta-label">{t.contact.submitLabel}</span>
                      <span aria-hidden="true" className="ea-cta-mark">
                        <ArrowRight className="ea-cta-arrow ea-cta-arrow-out" strokeWidth={2} />
                        <ArrowRight className="ea-cta-arrow ea-cta-arrow-in" strokeWidth={2} />
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
