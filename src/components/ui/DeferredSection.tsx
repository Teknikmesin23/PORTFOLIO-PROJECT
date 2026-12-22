import { useEffect, useRef, useState, type ReactNode } from 'react';

interface DeferredSectionProps {
  /** Anchor ID (e.g. "gallery") so navigation/hash scrolling works before the real section mounts. */
  anchorId: string;
  /** Minimum placeholder height to prevent layout shifts while scrolled off-screen. */
  minHeightClass: string;
  /** Extra CSS classes for the placeholder wrapper. */
  className?: string;
  /** Root margin for IntersectionObserver pre-loading before the section enters the viewport. */
  rootMargin?: string;
  /** Force immediate mount (e.g. when returning from an OAuth callback URL). */
  forceMount?: boolean;
  /** Children rendered once the section approaches the viewport or is targeted by hash/click. */
  children: ReactNode;
}

/**
 * Delays mounting heavy below-the-fold sections (Three.js gallery, MapLibre map,
 * Supabase comments, Spotify player) until they approach the viewport or the user
 * jumps to their anchor, keeping initial JS and main-thread work lean.
 */
export default function DeferredSection({
  anchorId,
  minHeightClass,
  className = 'border-t border-[var(--border-line)] bg-[var(--bg-page)]',
  rootMargin = '650px 0px',
  forceMount = false,
  children,
}: DeferredSectionProps) {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(() => {
    if (forceMount) return true;
    if (typeof window === 'undefined') return false;
    return window.location.hash === `#${anchorId}`;
  });

  useEffect(() => {
    if (forceMount && !shouldMount) {
      setShouldMount(true);
      return;
    }
    if (shouldMount) return;

    const mount = () => setShouldMount(true);

    const onHashChange = () => {
      if (window.location.hash === `#${anchorId}`) mount();
    };

    // Pre-mount immediately if a nav link targets this anchor so scrollIntoView lands accurately
    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!target) return;
      if (target.getAttribute('href') === `#${anchorId}`) {
        mount();
      }
    };

    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onDocumentClick, { capture: true });

    let io: IntersectionObserver | null = null;
    const node = placeholderRef.current;
    if (node && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            mount();
            io?.disconnect();
          }
        },
        { rootMargin }
      );
      io.observe(node);
    } else {
      mount();
    }

    return () => {
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onDocumentClick, { capture: true });
      io?.disconnect();
    };
  }, [anchorId, rootMargin, shouldMount, forceMount]);

  if (shouldMount) {
    return <>{children}</>;
  }

  return <div ref={placeholderRef} id={anchorId} aria-hidden="true" className={`${minHeightClass} ${className}`} />;
}
