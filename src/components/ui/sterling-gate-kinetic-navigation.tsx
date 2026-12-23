"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Check, ChevronDown, FileText, Globe, X } from "lucide-react";
import FlagIcon, { LANGUAGE_SHORT_CODE } from "@/src/components/ui/FlagIcon";
import { ThemeToggle } from "@/src/components/ui/theme-toggle";
import { usePreferences } from "@/src/context/PreferencesContext";
import { getArchiveStrings } from "@/src/data/readingArchive";
import { LANGUAGE_OPTIONS } from "@/src/data/translations";
import { getCommentsLocalePack } from "@/src/data/commentsTranslations";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
}

export interface KineticNavItem {
  label: string;
  href: string;
  index: string;
}

interface SterlingGateKineticNavigationProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  email?: string;
  phone?: string;
  fullName: string;
  onViewCv: () => void;
}

const SECTION_IDS = [
  "about",
  "education",
  "books",
  "certificates",
  "gallery",
  "journal",
  "location",
  "contact",
  "comments",
  "playlist",
] as const;

export function SterlingGateKineticNavigation({
  isOpen,
  onOpenChange,
  fullName,
  onViewCv,
}: SterlingGateKineticNavigationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const hasMountedRef = useRef(false);
  const scrollRequestRef=useRef(0);
  const [langOpen, setLangOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#about");

  const { theme, toggleTheme, language, setLanguage, t } = usePreferences();
  const archive = useMemo(() => getArchiveStrings(language), [language]);
  const activeLangCode = LANGUAGE_SHORT_CODE[language];

  const items: KineticNavItem[] = useMemo(
    () => [
      { index: "01", label: t.nav.about, href: "#about" },
      { index: "02", label: t.nav.education, href: "#education" },
      { index: "03", label: t.nav.works, href: "#books" },
      { index: "04", label: t.nav.certificates, href: "#certificates" },
      { index: "05", label: t.nav.gallery, href: "#gallery" },
      { index: "06", label: archive.menuLabel, href: "#journal" },
      { index: "07", label: t.nav.location, href: "#location" },
      { index: "08", label: t.nav.contact, href: "#contact" },
      { index: "09", label: getCommentsLocalePack(language).heading, href: "#comments" },
      { index: "10", label: "Spotify", href: "#playlist" },
    ],
    [t, archive.menuLabel, language]
  );

  useEffect(() => {
    try {
      if (!gsap.parseEase("main")) {
        CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
      }
      gsap.defaults({ ease: "main", duration: 0.65 });
    } catch {
      gsap.defaults({ ease: "power2.out", duration: 0.65 });
    }
  }, []);

  // The closed drawer needs no scroll/resize measurements. Recompute only when it opens.
  useEffect(() => {
    if (!isOpen) return;
    let rafId = 0;
    let offsets: Array<{ id: string; top: number }> = [];

    const measureOffsets = () => {
      const scrollY = window.scrollY;
      offsets = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return el ? { id: String(id), top: el.getBoundingClientRect().top + scrollY } : null;
      }).filter((item): item is { id: string; top: number } => item !== null);
    };

    const syncActive = () => {
      rafId = 0;
      const marker = window.scrollY + 180;
      let current = "#about";
      for (const item of offsets) {
        if (marker >= item.top) {
          current = `#${item.id}`;
        }
      }
      setActiveHref((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncActive);
      }
    };

    const onResize = () => {
      measureOffsets();
      onScroll();
    };

    measureOffsets();
    syncActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    const resizeObserver=typeof ResizeObserver!=="undefined"?new ResizeObserver(onResize):null;
    resizeObserver?.observe(document.body);
    return () => {
      resizeObserver?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) setLangOpen(false);
  }, [isOpen]);

  useEffect(() => {
    if (!langOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [langOpen]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const navWrap = root.querySelector<HTMLElement>(".nav-overlay-wrapper");
    const overlay = root.querySelector<HTMLElement>(".overlay");
    const menu = root.querySelector<HTMLElement>(".menu-content");
    const bgPanels = root.querySelectorAll<HTMLElement>(".backdrop-layer");
    const menuLinks = root.querySelectorAll<HTMLElement>(".nav-link");
    const fadeTargets = root.querySelectorAll<HTMLElement>("[data-menu-fade]");

    if (!navWrap || !menu) return;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (!isOpen) {
        gsap.set(navWrap, { display: "none", pointerEvents: "none" });
        gsap.set(menu, { xPercent: 102 });
        return;
      }
    }

    tlRef.current?.kill();

    const tl = gsap.timeline({
      defaults: { ease: gsap.parseEase("main") ? "main" : "power2.out" },
    });
    tlRef.current = tl;

    if (isOpen) {
      navWrap.setAttribute("data-nav", "open");
      tl.clear()
        .set(navWrap, { display: "block", pointerEvents: "auto" })
        .set(menu, { xPercent: 0 }, "<")
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.36 }, "<")
        .fromTo(
          bgPanels,
          { xPercent: 101 },
          { xPercent: 0, stagger: 0.08, duration: 0.48 },
          "<"
        )
        .fromTo(
          menuLinks,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.035,
            duration: 0.46,
            clearProps: "transform",
          },
          "<+=0.15"
        )
        .fromTo(
          fadeTargets,
          { autoAlpha: 0, yPercent: 12 },
          {
            autoAlpha: 1,
            yPercent: 0,
            stagger: 0.04,
            duration: 0.32,
            clearProps: "transform,opacity",
          },
          "<+=0.08"
        );
    } else {
      navWrap.setAttribute("data-nav", "closed");
      tl.clear()
        .to(overlay, { autoAlpha: 0, duration: 0.28 }, "<")
        .to(menu, { xPercent: 105, duration: 0.4 }, "<")
        .set(navWrap, { display: "none", pointerEvents: "none" });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (langOpen) {
          setLangOpen(false);
        } else {
          onOpenChange(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, langOpen, onOpenChange]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    const request=++scrollRequestRef.current;
    setLangOpen(false);
    if (href !== "#top") {
      setActiveHref(href);
    }
    onOpenChange(false);
    window.setTimeout(() => {
      if(request!==scrollRequestRef.current)return;
      if (href === "#top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const targetId = href.replace(/^#/, "");
      const deadline=performance.now()+4500;
      const scrollToReadySection=()=>{
        if(request!==scrollRequestRef.current)return;
        const target=document.getElementById(targetId);
        const ready=target&&target.getAttribute("aria-hidden")!=="true";
        if(ready||performance.now()>=deadline){target?.scrollIntoView({behavior:"smooth",block:"start"});return;}
        window.requestAnimationFrame(scrollToReadySection);
      };
      scrollToReadySection();
    }, 220);
  };

  const isDark = theme === "dark";

  return (
    <div ref={containerRef} className="sg-kinetic-wrapper">
      <div
        data-testid="kinetic-nav-drawer"
        data-nav={isOpen ? "open" : "closed"}
        aria-hidden={!isOpen}
        className="nav-overlay-wrapper fixed inset-0 z-[95] hidden pointer-events-none"
      >
        <div
          className="overlay fixed inset-0 bg-[#0b0c0f]/72"
          onClick={() => onOpenChange(false)}
        />

        <nav
          role="dialog"
          aria-modal="true"
          aria-label={archive.menuAriaLabel}
          className={`menu-content will-change-transform fixed inset-y-0 right-0 flex h-dvh w-full max-w-[560px] flex-col overflow-hidden ${
            isDark
              ? "border-l border-white/12 shadow-[-28px_0_80px_rgba(0,0,0,0.78)]"
              : "border-l border-black/10 shadow-[-24px_0_70px_rgba(14,14,16,0.28)]"
          }`}
        >
          {/* Staggered Sterling Gate swipe panels synced with active theme */}
          <div
            aria-hidden="true"
            className="menu-bg pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="backdrop-layer will-change-transform first absolute inset-0 bg-[var(--accent)]" />
            <div
              className={`backdrop-layer will-change-transform second absolute inset-0 ${
                isDark ? "bg-[#242730]" : "bg-[#eae5dc]"
              }`}
            />
            <div
              className={`backdrop-layer will-change-transform main-bg absolute inset-0 ${
                isDark ? "bg-[#14161b]" : "bg-[#f8f6f2]"
              }`}
            />
          </div>

          <div
            className={`menu-content-wrapper relative z-10 flex h-full flex-col overflow-hidden px-5 py-5 sm:px-8 sm:py-6 ${
              isDark ? "text-[#f3f1ed]" : "text-[#141210]"
            }`}
          >
            {/* Two-row panel header */}
            <header
              data-theme-ripple-host="true"
              className="relative z-30 shrink-0"
            >
              {/* Localized soft theme circle layer (strictly behind controls & clipped to header) */}
              <div
                data-theme-ripple-layer="true"
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-5 -top-5 bottom-0 z-0 overflow-hidden sm:-inset-x-8 sm:-top-6"
              />

              {/* Row 1: Full name link back to top (left) + Close X button (right) */}
              <div
                className={`relative z-10 flex items-center justify-between gap-4 border-b pb-4 ${
                  isDark ? "border-white/12" : "border-black/12"
                }`}
              >
                <a
                  href="#top"
                  data-testid="drawer-home-brand"
                  aria-label={`${fullName} — ${archive.backToTopNameAria}`}
                  onClick={(e) => handleLinkClick(e, "#top")}
                  className="font-ea-display truncate text-[16px] font-extrabold tracking-[-0.025em] transition-colors hover:text-[var(--accent)] sm:text-[18px]"
                >
                  {fullName}
                </a>

                <button
                  type="button"
                  data-testid="drawer-close-button"
                  onClick={() => onOpenChange(false)}
                  aria-label={archive.closeMenuAria}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isDark
                      ? "border-white/18 bg-white/[0.06] text-[#f3f1ed] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                      : "border-black/16 bg-black/[0.04] text-[#141210] hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                  }`}
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={2.1} />
                </button>
              </div>

              {/* Row 2: Compact language picker (globe + SVG flag + 2-letter code), Theme toggle, Primary orange View CV CTA */}
              <div
                data-menu-fade
                className={`relative z-10 flex flex-wrap items-center gap-2.5 border-b py-3.5 sm:flex-nowrap ${
                  isDark ? "border-white/12" : "border-black/12"
                }`}
              >
                {/* Compact language dropdown */}
                <div ref={langMenuRef} className="relative">
                  <button
                    type="button"
                    data-testid="drawer-language-trigger"
                    aria-haspopup="listbox"
                    aria-expanded={langOpen}
                    aria-label={archive.languageLabel}
                    onClick={() => setLangOpen((prev) => !prev)}
                    className={`font-ea-mono inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[11.5px] font-semibold tracking-[0.08em] uppercase transition-colors ${
                      isDark
                        ? "border-white/18 bg-white/[0.06] text-[#f3f1ed] hover:border-white/38 hover:bg-white/[0.11]"
                        : "border-black/16 bg-white/85 text-[#141210] hover:border-black/35 hover:bg-white"
                    }`}
                  >
                    <Globe className="h-3.5 w-3.5 opacity-75" />
                    <FlagIcon
                      code={language}
                      className="h-3.5 w-5 shrink-0"
                      ringClassName={isDark ? "ring-white/25" : "ring-black/15"}
                    />
                    <span>{activeLangCode}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 opacity-70 transition-transform duration-200 ${
                        langOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {langOpen && (
                    <div
                      role="listbox"
                      aria-label={archive.languageLabel}
                      data-testid="drawer-language-popover"
                      className={`absolute top-full left-0 z-50 mt-2 grid w-[224px] grid-cols-2 gap-1.5 rounded-2xl border p-2 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.48)] ${
                        isDark
                          ? "border-white/18 bg-[#1c1f27]"
                          : "border-black/14 bg-[#ffffff]"
                      }`}
                    >
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const active = language === opt.code;
                        const short2 = LANGUAGE_SHORT_CODE[opt.code];
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            role="option"
                            aria-selected={active}
                            data-testid={`drawer-lang-${opt.code}`}
                            aria-label={`${short2} — ${opt.nativeName}`}
                            title={opt.nativeName}
                            onClick={() => {
                              setLanguage(opt.code);
                              setLangOpen(false);
                            }}
                            className={`font-ea-mono flex h-10 items-center justify-between gap-2 rounded-xl border px-3 text-[11.5px] font-semibold tracking-[0.08em] uppercase transition-colors duration-150 ${
                              active
                                ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_8px_18px_-6px_rgba(255,72,41,0.65)]"
                                : isDark
                                ? "border-white/10 bg-white/[0.04] text-[#ebe8e2] hover:border-white/28 hover:bg-white/[0.1]"
                                : "border-black/8 bg-[#f6f4ef] text-[#141210] hover:border-black/25 hover:bg-[#ece8df]"
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <FlagIcon
                                code={opt.code}
                                className="h-3.5 w-5 shrink-0"
                                ringClassName={
                                  active
                                    ? "ring-white/40"
                                    : isDark
                                    ? "ring-white/25"
                                    : "ring-black/15"
                                }
                              />
                              <span>{short2}</span>
                            </span>
                            {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Theme toggle control */}
                <ThemeToggle
                  isDark={isDark}
                  onToggle={toggleTheme}
                  ariaLabel={isDark ? archive.lightMode : archive.darkMode}
                  testId="drawer-theme-toggle"
                />

                {/* Primary orange View CV CTA */}
                <button
                  type="button"
                  data-testid="drawer-view-cv"
                  onClick={() => {
                    onOpenChange(false);
                    onViewCv();
                  }}
                  className="ml-auto inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 text-[11px] font-bold tracking-[0.12em] text-white uppercase shadow-[0_10px_24px_-10px_rgba(255,72,41,0.75)] transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.98] sm:flex-initial sm:px-5"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{t.controls.viewCv}</span>
                </button>
              </div>
            </header>

            {/* Ten ordered section links (01–10); scroll only on shorter screens. */}
            <ul
              data-testid="drawer-nav-list"
              className="menu-list relative z-10 mt-1 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {items.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <li
                    key={item.href}
                    className={`menu-list-item flex min-h-[44px] flex-[1_0_44px] overflow-hidden border-b last:border-b-0 ${
                      isDark ? "border-white/10" : "border-black/10"
                    }`}
                  >
                    <a
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      data-active={isActive ? "true" : "false"}
                      data-testid={`drawer-nav-link-${item.href.replace(/^#/, "")}`}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className={`nav-link group relative flex h-full w-full items-center gap-4 overflow-hidden px-3 transition-colors sm:px-4 ${
                        isActive
                          ? isDark
                            ? "bg-[var(--accent)]/14"
                            : "bg-[var(--accent)]/10"
                          : ""
                      }`}
                    >
                      {/* Orange active left accent indicator */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-[var(--accent)] transition-opacity duration-200 ${
                          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-70"
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className={`nav-link-hover-bg pointer-events-none absolute inset-0 origin-left scale-x-0 transition-transform duration-150 ease-out group-hover:scale-x-100 ${
                          isDark ? "bg-white/[0.04]" : "bg-black/[0.03]"
                        }`}
                      />
                      <span
                        className={`font-ea-mono relative z-10 w-6 shrink-0 text-[11.5px] font-semibold tabular-nums transition-colors ${
                          isActive
                            ? "text-[var(--accent)]"
                            : isDark
                            ? "text-[#9d9a92] group-hover:text-[var(--accent)]"
                            : "text-[#6c665f] group-hover:text-[var(--accent)]"
                        }`}
                      >
                        {item.index}
                      </span>
                      <span
                        className={`nav-link-text font-ea-display relative z-10 truncate text-[16.5px] leading-tight font-extrabold tracking-[-0.02em] transition-transform duration-150 group-hover:translate-x-1.5 sm:text-[20px] ${
                          isActive
                            ? "text-[var(--accent)]"
                            : isDark
                            ? "text-[#f3f1ed] group-hover:text-[var(--accent)]"
                            : "text-[#141210] group-hover:text-[var(--accent)]"
                        }`}
                      >
                        {item.label}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
}

export default SterlingGateKineticNavigation;
