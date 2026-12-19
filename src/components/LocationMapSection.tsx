import { useCallback, useEffect, useRef, useState } from 'react';
import type * as MapLibreGL from 'maplibre-gl';
import { Compass, ExternalLink, MapPin } from 'lucide-react';
import {
  Map,
  MapMarker,
  MarkerContent,
  MarkerTooltip,
  useMap,
} from '@/src/components/ui/mapcn-marker-content';
import { usePreferences } from '@/src/context/PreferencesContext';
import {
  DEFAULT_SELECTED_REGION_ID,
  DUAL_REGION_VIEWPORT,
  LOCATION_REGIONS,
  getLocationRegionById,
  type LocationRegionId,
} from '@/src/data/locationRegions';

const REGION_PALETTE: Record<
  LocationRegionId,
  {
    light: { fill: string; stroke: string; badgeBg: string; dot: string };
    dark: { fill: string; stroke: string; badgeBg: string; dot: string };
  }
> = {
  cilacap: {
    light: {
      fill: '#ff4829',
      stroke: '#e23d20',
      badgeBg: '#e23d20',
      dot: '#e23d20',
    },
    dark: {
      fill: '#ff6448',
      stroke: '#ff6e54',
      badgeBg: '#ff5233',
      dot: '#ff6e54',
    },
  },
  yogyakarta: {
    light: {
      fill: '#0d7377',
      stroke: '#0b5f63',
      badgeBg: '#0d7377',
      dot: '#0d7377',
    },
    dark: {
      fill: '#2dd4bf',
      stroke: '#5eead4',
      badgeBg: '#0f766e',
      dot: '#2dd4bf',
    },
  },
};

function getRegionIds(id: LocationRegionId) {
  return {
    sourceId: `region-boundary-source-${id}`,
    fillId: `region-boundary-fill-${id}`,
    lineId: `region-boundary-line-${id}`,
  };
}

interface RegionBoundaryOverlayProps {
  selectedRegionId: LocationRegionId;
  theme: 'light' | 'dark';
  onSelectRegion: (id: LocationRegionId) => void;
  onMapReady?: (map: MapLibreGL.Map) => void;
}

function RegionBoundaryOverlay({
  selectedRegionId,
  theme,
  onSelectRegion,
  onMapReady,
}: RegionBoundaryOverlayProps) {
  const { map } = useMap();
  const stateRef = useRef({ selectedRegionId, theme, onSelectRegion });
  stateRef.current = { selectedRegionId, theme, onSelectRegion };

  const syncLayers = useCallback(() => {
    if (!map) return;
    try {
      if (!map.getStyle()) return;
    } catch {
      return;
    }

    const { selectedRegionId: activeId, theme: activeTheme } = stateRef.current;

    for (const region of LOCATION_REGIONS) {
      const { sourceId, fillId, lineId } = getRegionIds(region.id);
      const isSelected = region.id === activeId;
      const colors = REGION_PALETTE[region.id][activeTheme];

      const featureData = {
        type: 'Feature' as const,
        properties: {
          id: region.id,
          label: region.pinLabel,
          adminName: region.adminName,
        },
        geometry: region.geometry,
      };

      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, {
          type: 'geojson',
          data: featureData,
        });
      }

      if (!map.getLayer(fillId)) {
        map.addLayer({
          id: fillId,
          type: 'fill',
          source: sourceId,
          paint: {
            'fill-color': colors.fill,
            'fill-opacity': isSelected
              ? activeTheme === 'dark'
                ? 0.25
                : 0.21
              : activeTheme === 'dark'
                ? 0.1
                : 0.08,
          },
        });
      } else {
        map.setPaintProperty(fillId, 'fill-color', colors.fill);
        map.setPaintProperty(
          fillId,
          'fill-opacity',
          isSelected
            ? activeTheme === 'dark'
              ? 0.25
              : 0.21
            : activeTheme === 'dark'
              ? 0.1
              : 0.08
        );
      }

      if (!map.getLayer(lineId)) {
        map.addLayer({
          id: lineId,
          type: 'line',
          source: sourceId,
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': colors.stroke,
            'line-width': isSelected ? 2.8 : 1.7,
            'line-opacity': isSelected ? 0.96 : 0.72,
            'line-dasharray': isSelected ? [3, 2] : [2, 2.5],
          },
        });
      } else {
        map.setPaintProperty(lineId, 'line-color', colors.stroke);
        map.setPaintProperty(lineId, 'line-width', isSelected ? 2.8 : 1.7);
        map.setPaintProperty(lineId, 'line-opacity', isSelected ? 0.96 : 0.72);
        map.setPaintProperty(
          lineId,
          'line-dasharray',
          isSelected ? [3, 2] : [2, 2.5]
        );
      }
    }

    // Keep the selected region's fill & dashed border rendered above the unselected region
    const activeLayers = getRegionIds(activeId);
    try {
      if (map.getLayer(activeLayers.fillId)) map.moveLayer(activeLayers.fillId);
      if (map.getLayer(activeLayers.lineId)) map.moveLayer(activeLayers.lineId);
    } catch {
      // ignore if layer move occurs mid-style switch
    }
  }, [map]);

  useEffect(() => {
    if (!map) return;
    onMapReady?.(map);

    const handleStyleLoad = () => {
      syncLayers();
    };

    if (map.isStyleLoaded()) {
      syncLayers();
    }

    const clickHandlers: Array<{ layerId: string; fn: () => void }> = [];
    const enterHandlers: Array<{ layerId: string; fn: () => void }> = [];
    const leaveHandlers: Array<{ layerId: string; fn: () => void }> = [];

    for (const region of LOCATION_REGIONS) {
      const { fillId } = getRegionIds(region.id);
      const onClick = () => stateRef.current.onSelectRegion(region.id);
      const onEnter = () => {
        map.getCanvas().style.cursor = 'pointer';
      };
      const onLeave = () => {
        map.getCanvas().style.cursor = '';
      };

      map.on('click', fillId, onClick);
      map.on('mouseenter', fillId, onEnter);
      map.on('mouseleave', fillId, onLeave);

      clickHandlers.push({ layerId: fillId, fn: onClick });
      enterHandlers.push({ layerId: fillId, fn: onEnter });
      leaveHandlers.push({ layerId: fillId, fn: onLeave });
    }

    map.on('style.load', handleStyleLoad);
    map.on('load', handleStyleLoad);

    return () => {
      map.off('style.load', handleStyleLoad);
      map.off('load', handleStyleLoad);
      for (const h of clickHandlers) map.off('click', h.layerId, h.fn);
      for (const h of enterHandlers) map.off('mouseenter', h.layerId, h.fn);
      for (const h of leaveHandlers) map.off('mouseleave', h.layerId, h.fn);
    };
  }, [map, onMapReady, syncLayers]);

  useEffect(() => {
    syncLayers();
  }, [selectedRegionId, theme, syncLayers]);

  return null;
}

export default function LocationMapSection() {
  const { theme, t } = usePreferences();
  const mapRef = useRef<MapLibreGL.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<LocationRegionId>(
    DEFAULT_SELECTED_REGION_ID
  );
  const [shouldMountMap, setShouldMountMap] = useState(() =>
    typeof window !== 'undefined' && window.location.hash === '#location'
  );

  const isCompactInitial =
    typeof window !== 'undefined' && window.innerWidth < 640;

  const hasUserInteractedRef = useRef(false);

  useEffect(() => {
    if (shouldMountMap) return;
    const node = mapContainerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldMountMap(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountMap(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [shouldMountMap]);

  const fitBothRegions = useCallback((duration = 650) => {
    const map = mapRef.current;
    if (!map) return;
    const isCompact =
      typeof window !== 'undefined' && window.innerWidth < 640;
    try {
      map.fitBounds(DUAL_REGION_VIEWPORT.bounds, {
        padding: isCompact
          ? { top: 42, bottom: 56, left: 52, right: 68 }
          : { top: 44, bottom: 54, left: 48, right: 56 },
        maxZoom: 8.8,
        duration,
      });
    } catch {
      // ignore if map container not yet measured
    }
  }, []);

  const handleMapReady = useCallback(
    (map: MapLibreGL.Map) => {
      mapRef.current = map;
      const markInteracted = (event?: { originalEvent?: unknown }) => {
        if (event?.originalEvent) {
          hasUserInteractedRef.current = true;
        }
      };
      map.on('dragstart', markInteracted);
      map.on('zoomstart', markInteracted);
      window.requestAnimationFrame(() => {
        if (map.loaded()) {
          fitBothRegions(0);
        } else {
          map.once('load', () => fitBothRegions(0));
        }
      });
    },
    [fitBothRegions]
  );

  useEffect(() => {
    const node = mapContainerRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    let lastWidth = node.clientWidth;
    const ro = new ResizeObserver(() => {
      const map = mapRef.current;
      if (!map) return;
      map.resize();
      const nextWidth = node.clientWidth;
      if (!hasUserInteractedRef.current && nextWidth > 0 && Math.abs(nextWidth - lastWidth) > 8) {
        lastWidth = nextWidth;
        window.requestAnimationFrame(() => fitBothRegions(0));
      }
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, [fitBothRegions]);

  const selectedRegion = getLocationRegionById(selectedRegionId);

  const regionRows: Array<{
    id: LocationRegionId;
    label: string;
    value: string;
  }> = [
    {
      id: 'cilacap',
      label: t.map.address1Label,
      value: t.map.address1Value,
    },
    {
      id: 'yogyakarta',
      label: t.map.address2Label,
      value: t.map.address2Value,
    },
  ];

  const handleSelectRegion = useCallback((regionId: LocationRegionId) => {
    setSelectedRegionId(regionId);
  }, []);

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="scroll-mt-20 border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] lg:py-24"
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
              data-testid="location-recenter-btn"
              onClick={() => {
                hasUserInteractedRef.current = false;
                fitBothRegions(650);
              }}
              className="liquid-glass-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
              {t.map.recenterMap}
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch">
          {/* Interactive MapLibre Canvas — dashed GeoJSON polygons & interior labels (Cilacap & D.I. Yogyakarta) */}
          <div
            ref={mapContainerRef}
            data-testid="location-map-canvas"
            data-selected-region={selectedRegionId}
            className="liquid-glass-card relative h-[320px] overflow-hidden rounded-[24px] sm:h-[360px] lg:col-span-7 lg:h-full lg:min-h-[380px]"
          >
            {shouldMountMap ? (
              <Map
                ref={mapRef}
                theme={theme}
                center={DUAL_REGION_VIEWPORT.center}
                zoom={
                  isCompactInitial
                    ? DUAL_REGION_VIEWPORT.mobileZoom
                    : DUAL_REGION_VIEWPORT.desktopZoom
                }
                pitch={0}
                bearing={0}
                scrollZoom={false}
                className="h-full w-full"
              >
              <RegionBoundaryOverlay
                selectedRegionId={selectedRegionId}
                theme={theme}
                onSelectRegion={handleSelectRegion}
                onMapReady={handleMapReady}
              />

              {LOCATION_REGIONS.map((region) => {
                const isSelected = region.id === selectedRegionId;
                const colors = REGION_PALETTE[region.id][theme];
                const tooltipText =
                  region.id === 'cilacap'
                    ? t.map.cilacapTooltip
                    : t.map.yogyakartaTooltip;

                return (
                  <MapMarker
                    key={region.id}
                    longitude={region.labelPoint[0]}
                    latitude={region.labelPoint[1]}
                    onClick={() => handleSelectRegion(region.id)}
                  >
                    <MarkerContent className={isSelected ? 'z-20' : 'z-10'}>
                      <button
                        type="button"
                        data-testid={`location-region-label-${region.id}`}
                        data-selected={isSelected ? 'true' : 'false'}
                        aria-pressed={isSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectRegion(region.id);
                        }}
                        style={
                          isSelected
                            ? {
                                backgroundColor: colors.badgeBg,
                                borderColor: '#ffffff',
                              }
                            : {
                                borderColor: colors.stroke,
                              }
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-bold tracking-[0.08em] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(0,0,0,0.28)] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          isSelected
                            ? 'scale-105 text-white shadow-lg'
                            : 'bg-[var(--bg-surface)]/92 text-[var(--text-ink)] hover:scale-105'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundColor: isSelected ? '#ffffff' : colors.dot,
                          }}
                          className="h-1.5 w-1.5 rounded-full"
                        />
                        <span>{region.pinLabel}</span>
                      </button>
                    </MarkerContent>

                    <MarkerTooltip className="bg-[var(--text-ink)] text-[var(--bg-page)]">
                      {tooltipText}
                    </MarkerTooltip>
                  </MapMarker>
                );
              })}
              </Map>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[var(--bg-muted)]/60">
                <p className="font-ea-mono text-xs tracking-widest text-[var(--text-muted)] uppercase">
                  Cilacap · D.I. Yogyakarta
                </p>
              </div>
            )}
          </div>

          {/* Location Card (right on desktop, below map on mobile) */}
          <div
            data-testid="location-address-card"
            className="liquid-glass-card flex flex-col justify-between gap-6 rounded-[24px] p-6 sm:p-7 lg:col-span-5"
          >
            <div className="space-y-5">
              <div>
                <p className="font-ea-mono text-[10px] font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
                  {t.map.baseBadge}
                </p>
                <h3
                  data-testid="location-card-heading"
                  className="font-ea-display mt-1.5 text-2xl leading-tight font-black tracking-[-0.025em] text-[var(--text-ink)] uppercase sm:text-[26px]"
                >
                  {t.map.addressHeading}
                </h3>
              </div>

              {/* Selectable 2-row general regions table */}
              <div
                data-testid="location-address-lines"
                role="radiogroup"
                aria-label={t.map.addressHeading}
                className="liquid-glass-subcard divide-y divide-[var(--border-line)] overflow-hidden rounded-[16px]"
              >
                {regionRows.map((row) => {
                  const isSelected = row.id === selectedRegionId;
                  const colors = REGION_PALETTE[row.id][theme];
                  return (
                    <button
                      key={row.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-testid={`location-row-${row.id}`}
                      data-selected={isSelected ? 'true' : 'false'}
                      onClick={() => handleSelectRegion(row.id)}
                      className={`grid w-full cursor-pointer grid-cols-1 gap-1 px-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] sm:grid-cols-[118px_1fr] sm:items-center sm:gap-3 ${
                        isSelected
                          ? 'bg-[var(--bg-muted)]/90'
                          : 'hover:bg-[var(--bg-muted)]/45'
                      }`}
                      style={
                        isSelected
                          ? {
                              boxShadow: `inset 3px 0 0 0 ${colors.stroke}`,
                            }
                          : undefined
                      }
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full border transition-transform"
                          style={
                            isSelected
                              ? {
                                  backgroundColor: colors.dot,
                                  borderColor: colors.stroke,
                                  transform: 'scale(1.1)',
                                }
                              : {
                                  backgroundColor: 'transparent',
                                  borderColor: colors.stroke,
                                }
                          }
                          aria-hidden="true"
                        />
                        <span
                          className="font-ea-mono text-[10.5px] font-semibold tracking-[0.12em] uppercase"
                          style={{ color: isSelected ? colors.stroke : undefined }}
                        >
                          {row.label}
                        </span>
                      </span>
                      <span
                        className={`text-[13.5px] leading-[1.45] ${
                          isSelected
                            ? 'font-semibold text-[var(--text-ink)]'
                            : 'font-medium text-[var(--text-ink)]/90'
                        }`}
                      >
                        {row.value}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border-line)] pt-5">
              <a
                href={selectedRegion.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="location-google-maps-btn"
                data-region={selectedRegion.id}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--accent)] px-5 py-3 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase shadow-[0_12px_26px_-10px_rgba(255,72,41,0.55)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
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
