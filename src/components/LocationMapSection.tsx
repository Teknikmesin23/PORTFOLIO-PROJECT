import { useEffect, useRef, useState } from 'react';
import type * as MapLibreGL from 'maplibre-gl';
import { Check, Compass, Copy, ExternalLink, MapPin } from 'lucide-react';
import {
  Map,
  MapMarker,
  MarkerContent,
  MarkerLabel,
  MarkerTooltip
} from '@/src/components/ui/mapcn-marker-content';
import { usePreferences } from '@/src/context/PreferencesContext';
import { AUTHOR_PROFILE } from '@/src/data/portfolioData';

export default function LocationMapSection() {
  const { theme, t } = usePreferences();
  const mapRef = useRef<MapLibreGL.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mapVisible, setMapVisible] = useState(true);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const { lat, lng, mapsUrl } = AUTHOR_PROFILE.coordinates;

  useEffect(() => {
    const node = mapContainerRef.current;
    let io: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          setMapVisible(Boolean(entry?.isIntersecting));
        },
        { threshold: 0.05 }
      );
      io.observe(node);
    }
    return () => {
      io?.disconnect();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleRecenter = () => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom: 13.8,
      pitch: 42,
      bearing: -12,
      duration: 950
    });
  };

  const fullFormattedAddress = [
    t.map.streetValue,
    t.map.villageValue,
    t.map.districtValue,
    t.map.provinceValue
  ].join(', ');

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullFormattedAddress);
      }
      setCopiedAddress(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedAddress(false);
      }, 2200);
    } catch {
      // Clipboard write unavailable in restricted context
    }
  };

  const postalRows = [
    { label: t.map.streetLabel, value: t.map.streetValue },
    { label: t.map.villageLabel, value: t.map.villageValue },
    { label: t.map.districtLabel, value: t.map.districtValue },
    { label: t.map.provinceLabel, value: t.map.provinceValue }
  ];

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] transition-colors duration-300 lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-6 border-b border-[var(--border-line)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {t.map.eyebrow}
            </p>
            <h2
              id="location-heading"
              className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[56px]"
            >
              {t.map.heading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
              {t.map.recenterMap}
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch">
          {/* Interactive MapLibre Canvas */}
          <div
            ref={mapContainerRef}
            className="relative h-[320px] overflow-hidden rounded-[6px] border border-[var(--border-line)] bg-[var(--bg-muted)] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.38)] sm:h-[360px] lg:col-span-7 lg:h-full lg:min-h-[360px]"
          >
            <Map
              ref={mapRef}
              theme={theme}
              center={[lng, lat]}
              zoom={13.5}
              pitch={38}
              bearing={-10}
              scrollZoom={false}
              className="h-full w-full"
            >
              <MapMarker longitude={lng} latitude={lat}>
                <MarkerContent>
                  <div className="relative flex items-center justify-center">
                    <span
                      className={`absolute h-10 w-10 rounded-full bg-[var(--accent)] opacity-35 ${
                        mapVisible ? 'animate-ping' : ''
                      }`}
                    />
                    <span className="relative grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-[var(--accent)] text-white shadow-xl">
                      <MapPin className="h-4 w-4" />
                    </span>
                  </div>
                </MarkerContent>

                <MarkerLabel
                  position="bottom"
                  className="rounded border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-2 py-0.5 text-[var(--text-ink)] shadow-sm"
                >
                  {t.map.markerLabel}
                </MarkerLabel>

                <MarkerTooltip className="bg-[var(--text-ink)] text-[var(--bg-page)]">
                  {t.map.markerTooltip}
                </MarkerTooltip>
              </MapMarker>
            </Map>
          </div>

          {/* Standardized Address Card (compact vertical fit matching Map height) */}
          <div
            data-testid="location-address-card"
            className="flex flex-col justify-between gap-6 border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 sm:p-7 lg:col-span-5"
          >
            <div className="space-y-5">
              {/* Card Header with Official Badge & Quick Copy Address Button */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-ea-mono text-[10px] font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
                    {t.map.baseBadge}
                  </p>
                  <h3 className="font-ea-display mt-1.5 text-2xl leading-tight font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[26px]">
                    {t.map.addressHeading}
                  </h3>
                </div>

                <button
                  type="button"
                  data-testid="location-copy-address"
                  onClick={handleCopyAddress}
                  className="font-ea-mono inline-flex items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-page)] px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-[var(--text-ink)] uppercase transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="h-3 w-3 text-[var(--accent)]" />
                      <span>{t.map.addressCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>{t.map.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Standardized 4-Row Administrative Postal Hierarchy */}
              <address
                data-testid="location-address-lines"
                className="not-italic divide-y divide-[var(--border-line)] rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-page)]/55"
              >
                {postalRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-0.5 px-3.5 py-2.5 sm:grid-cols-[126px_1fr] sm:items-baseline sm:gap-3"
                  >
                    <span className="font-ea-mono text-[10px] font-medium tracking-[0.12em] text-[var(--text-muted)] uppercase">
                      {row.label}
                    </span>
                    <span className="text-[13.5px] leading-[1.45] font-medium text-[var(--text-ink)]">
                      {row.value}
                    </span>
                  </div>
                ))}
              </address>
            </div>

            <div className="border-t border-[var(--border-line)] pt-5">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                data-testid="location-google-maps-btn"
                className="inline-flex w-full items-center justify-center gap-2.5 bg-[var(--accent)] px-5 py-3 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
              >
                <MapPin className="h-4 w-4" />
                <span>{t.map.openGoogleMaps}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
