import { useEffect, useMemo, useRef, useState } from 'react';
import { Globe } from 'lucide-react';

interface LiveProjectFrameProps {
  url: string;
  title: string;
  className?: string;
}

const VIRTUAL_WIDTH = 1280;
const VIRTUAL_HEIGHT = 800;

export default function LiveProjectFrame({ url, title, className = '' }: LiveProjectFrameProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);
  const [loaded, setLoaded] = useState(false);
  const [shouldMountIframe, setShouldMountIframe] = useState(false);

  const displayHost = useMemo(() => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }, [url]);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const update = () => {
      const width = node.clientWidth;
      if (width > 0) setScale(width / VIRTUAL_WIDTH);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            setShouldMountIframe(true);
            io?.disconnect();
          }
        },
        { rootMargin: '260px 0px' }
      );
      io.observe(node);
    } else {
      setShouldMountIframe(true);
    }

    return () => {
      ro.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-muted)] shadow-[0_14px_34px_-22px_rgba(0,0,0,0.45)] ${className}`}
    >
      {/* Minimal browser window bar */}
      <div className="flex items-center gap-2.5 border-b border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/85" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/85" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-[var(--border-line)] bg-[var(--bg-page)]/80 px-2.5 py-0.5 text-[10.5px] font-medium text-[var(--text-muted)]">
          <Globe className="h-3 w-3 shrink-0 opacity-70" />
          <span className="truncate font-ea-mono">{displayHost}</span>
        </div>
      </div>

      {/* Scaled desktop iframe viewport */}
      <div
        ref={viewportRef}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-page)]"
      >
        {!loaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--bg-muted)] text-[var(--text-muted)]">
            <span className="font-ea-mono text-[10px] tracking-[0.18em] uppercase opacity-75">
              {displayHost}
            </span>
            <span className="h-1 w-20 overflow-hidden rounded-full bg-[var(--border-line)]">
              <span className="block h-full w-1/2 animate-pulse rounded-full bg-[var(--accent)]" />
            </span>
          </div>
        )}
        {shouldMountIframe && (
          <iframe
            src={url}
            title={title}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={() => setLoaded(true)}
            className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white transition-opacity duration-500"
            style={{
              width: `${VIRTUAL_WIDTH}px`,
              height: `${VIRTUAL_HEIGHT}px`,
              transform: `scale(${scale})`,
              opacity: loaded ? 1 : 0,
            }}
          />
        )}
      </div>
    </div>
  );
}
