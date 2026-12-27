"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { GALLERY_ARTWORKS } from "@/src/data/portfolioData";
import { optimizeCloudinaryImage } from "@/src/utils/cloudinary";
export { area, clipRect, rng, shatter, strike, type Pt } from "@/src/utils/glassShatter";

export type GlassImage = { src: string; alt?: string; focalX?: number; focalY?: number };
export type HangingGlassGalleryProps = {
  images?: GlassImage[]; eyebrow?: string; title?: ReactNode; caption?: string;
  theme?: "light" | "dark"; focusRequest?: { index: number; nonce: number } | null;
  autoPlay?: boolean; height?: string; className?: string; style?: CSSProperties;
  onActiveChange?: (index: number) => void; onSelectImage?: (index: number) => void;
};

/** One real photograph per card, with native scrolling and glass chrome. */
export default function HangingGlassGallery({
  images = GALLERY_ARTWORKS, eyebrow, title, caption, theme = "dark",
  focusRequest, autoPlay = true, height = "clamp(520px, 78svh, 740px)",
  className = "", style, onActiveChange, onSelectImage,
}: HangingGlassGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const activeRef = useRef(0);
  const activeCallback = useRef(onActiveChange);
  activeCallback.current = onActiveChange;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const signature = images.map(x => x.src).join("|");
  const updateActive = (index: number) => {
    if (activeRef.current !== index) { activeRef.current = index; setActive(index); activeCallback.current?.(index); }
  };
  const focus = (index: number, animated = true) => {
    const element = trackRef.current;
    if (!element || !images.length) return;
    const next = ((index % images.length) + images.length) % images.length;
    const card = element.children[next] as HTMLElement | undefined;
    if (!card) return;
    const left = card.offsetLeft - (element.clientWidth - card.clientWidth) / 2;
    updateActive(next);
    element.scrollTo({ left, behavior: animated && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  };
  useEffect(() => { focus(Math.min(activeRef.current, Math.max(0, images.length - 1)), false); }, [signature]);
  useEffect(() => { if (focusRequest) focus(focusRequest.index); }, [focusRequest]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!inView || !autoPlay || paused || images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) focus(activeRef.current + 1, activeRef.current !== images.length - 1);
    }, 5800);
    return () => window.clearInterval(timer);
  }, [inView, autoPlay, paused, signature]);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let timer = 0;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const center = track.scrollLeft + track.clientWidth / 2;
        const cards = Array.from(track.children) as HTMLElement[];
        const index = cards.reduce((best, card, i) => Math.abs(card.offsetLeft + card.clientWidth / 2 - center) < Math.abs(cards[best].offsetLeft + cards[best].clientWidth / 2 - center) ? i : best, 0);
        if (cards.length) updateActive(index);
      }, 120);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.clearTimeout(timer); track.removeEventListener("scroll", onScroll); };
  }, [signature]);
  return (
    <div ref={rootRef} data-visible={inView} data-testid="glass-gallery" data-theme={theme} data-front-pane={active + 1} className={`relative isolate flex min-w-0 flex-col overflow-hidden bg-[var(--bg-muted)] ${className}`} style={{ height, ...style }}
      onFocusCapture={e => { if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) setPaused(true); }} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}>
      <style>{`@keyframes hgg-hang-sway { 0%,100% { rotate:-.45deg; } 50% { rotate:.45deg; } } .hgg-hanging-card { transform-origin: 50% 0%; animation: hgg-hang-sway 5.4s ease-in-out infinite; } [data-visible=false] .hgg-hanging-card {animation-play-state:paused} @media(prefers-reduced-motion:reduce){.hgg-hanging-card{animation:none}}`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/35 via-transparent to-black/5 dark:from-white/8 dark:to-black/30" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-5 z-10 h-px bg-gradient-to-r from-transparent via-amber-900/35 to-transparent dark:via-amber-100/30" />
      <div ref={trackRef} className="relative flex min-h-0 flex-1 snap-x snap-mandatory items-center gap-5 overflow-x-auto overscroll-x-contain py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "max(18px, calc((100% - min(78vw, 320px)) / 2))" }}
        onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)}
        onPointerCancel={() => setPaused(false)} onKeyDown={e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); focus(activeRef.current + (e.key === "ArrowRight" ? 1 : -1)); } }}>
        {images.map((image, index) => (
          <div key={`${image.src}-${index}`} className="hgg-hanging-card relative flex h-[96%] max-h-[535px] w-[min(78vw,320px)] shrink-0 snap-center flex-col pt-8" style={{animationDelay: `${-(index % 5) * .85}s`}}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-[22%] top-0 h-9">
              <span className="absolute left-0 top-0 h-8 w-px bg-gradient-to-b from-amber-900/20 to-amber-950/65 dark:from-white/15 dark:to-white/45" />
              <span className="absolute right-0 top-0 h-8 w-px bg-gradient-to-b from-amber-900/20 to-amber-950/65 dark:from-white/15 dark:to-white/45" />
              <span className="absolute -left-[3px] top-6 z-10 h-[13px] w-[7px] rounded-full bg-gradient-to-b from-[#e2c995] to-[#8a663c] shadow-sm dark:from-[#e6d2ad] dark:to-[#866748]" />
              <span className="absolute -right-[3px] top-6 z-10 h-[13px] w-[7px] rounded-full bg-gradient-to-b from-[#e2c995] to-[#8a663c] shadow-sm dark:from-[#e6d2ad] dark:to-[#866748]" />
            </div>
            <button type="button" data-testid={`gallery-photo-${index}`} aria-label={image.alt || `Photo ${index + 1}`} aria-pressed={active === index}
            onClick={() => { focus(index); onSelectImage?.(index); }}
            className={`liquid-glass-subcard relative flex min-h-0 flex-1 w-full flex-col overflow-hidden rounded-[24px] border p-3 text-left shadow-[0_20px_45px_-20px_rgba(0,0,0,.40)] transition-[transform,opacity,box-shadow,border-color] duration-500 ease-out motion-reduce:transition-none ${active === index ? "scale-100 border-white/70 opacity-100 dark:border-white/25" : "scale-[.94] border-white/35 opacity-80 hover:opacity-100 dark:border-white/10"}`}>
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-[15px] bg-black/5 dark:bg-black/25">
              <img src={optimizeCloudinaryImage(image.src, 960)} alt={image.alt || ""} loading={index < 3 ? "eager" : "lazy"} decoding="async" draggable={false} className="h-full w-full object-contain" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[15px] ring-1 ring-inset ring-black/5 dark:ring-white/8" />
            </div>
            <div className="flex items-center gap-2 px-1 pt-2.5 pb-1">
              <span className="font-ea-mono shrink-0 text-[10px] tabular-nums text-[var(--text-muted)]">{String(index + 1).padStart(2,"0")}</span>
              <span className="line-clamp-2 min-w-0 text-xs font-medium leading-snug text-[var(--text-ink)]">{image.alt}</span>
            </div>
            </button>
          </div>
        ))}
      </div>
      <div className="relative mx-4 mb-4 flex shrink-0 items-center justify-between gap-3 rounded-[20px] border border-white/40 bg-white/40 px-4 py-3 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-black/20 sm:mx-6 sm:px-5">
        <div className="min-w-0">
          <p className="font-ea-mono truncate text-[10px] uppercase tracking-[.1em] text-[var(--text-muted)]">{eyebrow}</p>
          <h3 className="mt-1 font-ea-display text-lg font-semibold leading-snug text-[var(--text-ink)]">{title}</h3>
          {caption && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">{caption}</p>}
        </div>
        <span className="shrink-0 rounded-full border border-[var(--border-line)] px-3 py-1.5 text-xs tabular-nums text-[var(--text-muted)]">{active + 1} / {images.length}</span>
      </div>
    </div>
  );
}
