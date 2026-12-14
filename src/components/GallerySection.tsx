import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, MapPin, Tag } from "lucide-react";
import HangingGlassGallery from "@/src/components/ui/hanging-glass-gallery";
import { usePreferences } from "@/src/context/PreferencesContext";
import { GALLERY_ARTWORKS } from "@/src/data/portfolioData";
import { formatCounter } from "@/src/utils/portfolio";

interface GallerySectionProps {
  onSelectPlate: (index: number) => void;
  isModalOpen?: boolean;
}

export default function GallerySection({ onSelectPlate, isModalOpen = false }: GallerySectionProps) {
  const { t, theme } = usePreferences();
  const [activePlate, setActivePlate] = useState(0);
  const [focusRequest, setFocusRequest] = useState<{ index: number; nonce: number } | null>(null);

  const localizedArtworks = GALLERY_ARTWORKS.map((item, idx) => {
    const localized = t.gallery.plates[idx];
    return {
      ...item,
      title: localized?.title ?? item.title,
      metaType: localized?.metaType ?? item.metaType,
      meta: localized?.meta ?? item.meta,
      description: localized?.description ?? item.description,
      alt: localized?.title ?? item.alt,
    };
  });

  const safeIndex =
    ((activePlate % localizedArtworks.length) + localizedArtworks.length) %
    localizedArtworks.length;
  const current = localizedArtworks[safeIndex] ?? localizedArtworks[0];
  const metaKindLabel =
    current.metaType === "location" ? t.gallery.locationLabel : t.gallery.categoryLabel;

  const focusPlate = (index: number) => {
    const next =
      ((index % localizedArtworks.length) + localizedArtworks.length) %
      localizedArtworks.length;
    setActivePlate(next);
    setFocusRequest((prev) => ({ index: next, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] transition-colors duration-300 lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-6 border-b border-[var(--border-line)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {t.gallery.eyebrow}
            </p>
            <h2
              id="gallery-heading"
              className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[56px]"
            >
              {t.gallery.heading}
            </h2>
          </div>

          <div className="flex flex-col items-start gap-2.5 lg:items-end">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-ea-mono text-[10.5px] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase tabular-nums">
                {t.gallery.nowFront} · {formatCounter(safeIndex, localizedArtworks.length)}
              </span>

              <div
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)]/75 px-2.5 py-1.5 backdrop-blur-xl"
                aria-hidden="true"
              >
                {localizedArtworks.map((item, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => focusPlate(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        active
                          ? "w-5 bg-[var(--accent)]"
                          : "w-1.5 bg-[var(--text-muted)]/40 hover:bg-[var(--text-ink)]/65"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-medium text-[var(--text-ink)]">
              <span>{current.title}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="font-ea-mono inline-flex items-center gap-1.5 text-[11.5px] font-normal text-[var(--text-muted)]">
                {current.metaType === "location" ? (
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <Tag className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                )}
                <span>{current.meta}</span>
              </span>
            </p>

            {/* Frosted iOS liquid glass outer toolbar (kept outside WebGL canvas) */}
            <div className="mt-1 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/78 p-1 shadow-[0_12px_30px_-14px_rgba(0,0,0,0.32)] backdrop-blur-xl">
              <button
                type="button"
                aria-label={t.gallery.previousButton}
                onClick={() => focusPlate(safeIndex - 1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-transparent text-[var(--text-ink)] transition-all duration-200 hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--accent)] sm:h-8.5 sm:w-8.5"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={t.gallery.nextButton}
                onClick={() => focusPlate(safeIndex + 1)}
                className="grid h-10 w-10 place-items-center rounded-full border border-transparent text-[var(--text-ink)] transition-all duration-200 hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--accent)] sm:h-8.5 sm:w-8.5"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="mx-0.5 h-4 w-px bg-[var(--border-line)]" aria-hidden="true" />
              <button
                type="button"
                data-testid="gallery-inspect-active"
                onClick={() => onSelectPlate(safeIndex)}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 text-[10.5px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--bg-page)] uppercase transition-all duration-200 hover:bg-[var(--accent)] hover:text-white sm:h-8.5"
              >
                <Expand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.gallery.inspectButton}</span>
              </button>
            </div>
          </div>
        </div>

        <div
          className={`mt-10 overflow-hidden rounded-[22px] border transition-colors duration-300 ${
            theme === "dark"
              ? "border-white/12 shadow-[0_32px_72px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.14)]"
              : "border-black/10 shadow-[0_28px_64px_-26px_rgba(20,18,16,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]"
          }`}
        >
          <HangingGlassGallery
            images={localizedArtworks}
            eyebrow={`${metaKindLabel} · ${current.meta}`}
            title={current.title}
            caption={current.description}
            theme={theme}
            focusRequest={focusRequest}
            autoPlay={!isModalOpen}
            height="clamp(520px, 78svh, 740px)"
            onActiveChange={setActivePlate}
            onSelectImage={(index) => onSelectPlate(index)}
          />
        </div>
      </div>
    </section>
  );
}
