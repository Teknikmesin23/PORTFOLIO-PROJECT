import {announceAxonDetail} from '@/src/utils/axonEvents';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as MapLibreGL from 'maplibre-gl';
import {
  ArrowUpRight,
  Check,
  Compass,
  Globe2,
  GraduationCap,
  Home,
  LocateFixed,
  Map as MapIcon,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  Map,
  MapMarker,
  MarkerContent,
  useMap,
} from '@/src/components/ui/mapcn-marker-content';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { usePreferences } from '@/src/context/PreferencesContext';
import {
  DEFAULT_SELECTED_REGION_ID,
  DUAL_REGION_VIEWPORT,
  LOCATION_REGIONS,
  getLocationRegionById,
  type LocationRegionId,
} from '@/src/data/locationRegions';
import {
  FALLBACK_DARK_STYLE_URL,
  FALLBACK_LIGHT_STYLE_URL,
  LIBERTY_STYLE_URL,
  buildSatelliteHybridStyle,
  findFirstLabelLayerId,
  formatRegionCoordinates,
  getAppleMapControlLabels,
  transformLibertyToAppleMapsStyle,
  type AppleMapMode,
} from '@/src/utils/appleMapStyles';

const REGION_PALETTE: Record<
  LocationRegionId,
  {
    light: { fill: string; stroke: string; pinTop: string; pinBottom: string; dot: string; tintBg: string };
    dark: { fill: string; stroke: string; pinTop: string; pinBottom: string; dot: string; tintBg: string };
    satellite: { fill: string; stroke: string };
  }
> = {
  cilacap: {
    light: {
      fill: '#ff4f33',
      stroke: '#e23b20',
      pinTop: '#ff6950',
      pinBottom: '#e0311a',
      dot: '#ff4529',
      tintBg: 'rgba(255, 72, 41, 0.12)',
    },
    dark: {
      fill: '#ff684d',
      stroke: '#ff8169',
      pinTop: '#ff7a61',
      pinBottom: '#e63d25',
      dot: '#ff684d',
      tintBg: 'rgba(255, 92, 61, 0.18)',
    },
    satellite: {
      fill: '#ff6247',
      stroke: '#ffffff',
    },
  },
  yogyakarta: {
    light: {
      fill: '#0a9b96',
      stroke: '#087c78',
      pinTop: '#1cc4bc',
      pinBottom: '#087c78',
      dot: '#0a9b96',
      tintBg: 'rgba(10, 155, 150, 0.12)',
    },
    dark: {
      fill: '#2dd4bf',
      stroke: '#5eead4',
      pinTop: '#38e1cc',
      pinBottom: '#0d9488',
      dot: '#2dd4bf',
      tintBg: 'rgba(45, 212, 191, 0.16)',
    },
    satellite: {
      fill: '#2dd4bf',
      stroke: '#ffffff',
    },
  },
};

function getRegionIds(id: LocationRegionId) {
  return {
    sourceId: `region-boundary-source-${id}`,
    fillId: `region-boundary-fill-${id}`,
    glowId: `region-boundary-glow-${id}`,
    lineId: `region-boundary-line-${id}`,
  };
}

let libertySpecCache: MapLibreGL.StyleSpecification | null = null;
let libertySpecPromise: Promise<MapLibreGL.StyleSpecification | null> | null = null;

function fetchLibertySpec(): Promise<MapLibreGL.StyleSpecification | null> {
  if (libertySpecCache) return Promise.resolve(libertySpecCache);
  if (!libertySpecPromise) {
    libertySpecPromise = fetch(LIBERTY_STYLE_URL)
      .then((res) => (res.ok ? (res.json() as Promise<MapLibreGL.StyleSpecification>) : null))
      .then((spec) => {
        if (spec && Array.isArray(spec.layers)) {
          libertySpecCache = spec;
          return spec;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        libertySpecPromise = null;
      });
  }
  return libertySpecPromise;
}

interface RegionBoundaryOverlayProps {
  selectedRegion: LocationRegionId;
  hoveredRegionId: LocationRegionId | null;
  theme: 'light' | 'dark';
  mapMode: AppleMapMode;
  onMapBackgroundClick: () => void;
  onHoverRegion: (id: LocationRegionId | null) => void;
  onMapReady?: (map: MapLibreGL.Map) => void;
}

function RegionBoundaryOverlay({
  selectedRegion,
  hoveredRegionId,
  theme,
  mapMode,
  onMapBackgroundClick,
  onHoverRegion,
  onMapReady,
}: RegionBoundaryOverlayProps) {
  const { map } = useMap();
  const stateRef = useRef({
    selectedRegion,
    hoveredRegionId,
    theme,
    mapMode,
    onMapBackgroundClick,
    onHoverRegion,
  });
  stateRef.current = {
    selectedRegion,
    hoveredRegionId,
    theme,
    mapMode,
    onMapBackgroundClick,
    onHoverRegion,
  };

  const syncLayers = useCallback(() => {
    if (!map) return;
    try {
      if (!map.getStyle()) return;
    } catch {
      return;
    }

    const {
      selectedRegion: activeId,
      hoveredRegionId: hoveredId,
      theme: activeTheme,
      mapMode: activeMode,
    } = stateRef.current;

    const beforeLabelId =
      activeMode === 'standard' ? findFirstLabelLayerId(map) : undefined;

    for (const region of LOCATION_REGIONS) {
      const { sourceId, fillId, glowId, lineId } = getRegionIds(region.id);
      const isSelected = region.id === activeId;
      const isHovered = region.id === hoveredId;
      const palette = REGION_PALETTE[region.id][activeTheme];
      const satColors = REGION_PALETTE[region.id].satellite;
      const fillColor = activeMode === 'satellite' ? satColors.fill : palette.fill;
      const strokeColor = activeMode === 'satellite' ? satColors.stroke : palette.stroke;
      const baseOpacity =
        activeMode === 'satellite'
          ? isSelected
            ? 0.24
            : 0.1
          : isSelected
            ? activeTheme === 'dark'
              ? 0.24
              : 0.17
            : activeTheme === 'dark'
              ? 0.09
              : 0.07;
      const fillOpacity = isHovered ? Math.min(0.32, baseOpacity + 0.06) : baseOpacity;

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
        map.addLayer(
          {
            id: fillId,
            type: 'fill',
            source: sourceId,
            paint: {
              'fill-color': fillColor,
              'fill-opacity': fillOpacity,
            },
          },
          beforeLabelId
        );
      } else {
        map.setPaintProperty(fillId, 'fill-color', fillColor);
        map.setPaintProperty(fillId, 'fill-opacity', fillOpacity);
      }

      if (!map.getLayer(glowId)) {
        map.addLayer(
          {
            id: glowId,
            type: 'line',
            source: sourceId,
            layout: {
              'line-cap': 'round',
              'line-join': 'round',
            },
            paint: {
              'line-color': fillColor,
              'line-width': isSelected ? 6.5 : 3,
              'line-opacity': isSelected ? 0.22 : 0.08,
              'line-blur': 2.5,
            },
          },
          beforeLabelId
        );
      } else {
        map.setPaintProperty(glowId, 'line-color', fillColor);
        map.setPaintProperty(glowId, 'line-width', isSelected ? 6.5 : 3);
        map.setPaintProperty(glowId, 'line-opacity', isSelected ? 0.22 : 0.08);
      }

      if (!map.getLayer(lineId)) {
        map.addLayer(
          {
            id: lineId,
            type: 'line',
            source: sourceId,
            layout: {
              'line-cap': 'round',
              'line-join': 'round',
            },
            paint: {
              'line-color': strokeColor,
              'line-width': isSelected ? 2.1 : 1.25,
              'line-opacity': isSelected ? (activeMode === 'satellite' ? 0.94 : 0.88) : 0.56,
            },
          },
          beforeLabelId
        );
      } else {
        map.setPaintProperty(lineId, 'line-color', strokeColor);
        map.setPaintProperty(lineId, 'line-width', isSelected ? 2.1 : 1.25);
        map.setPaintProperty(
          lineId,
          'line-opacity',
          isSelected ? (activeMode === 'satellite' ? 0.94 : 0.88) : 0.56
        );
      }
    }

    // Keep selected region ordered above unselected while staying under city labels
    const activeLayers = getRegionIds(activeId);
    try {
      if (map.getLayer(activeLayers.fillId)) {
        map.moveLayer(activeLayers.fillId, beforeLabelId);
      }
      if (map.getLayer(activeLayers.glowId)) {
        map.moveLayer(activeLayers.glowId, beforeLabelId);
      }
      if (map.getLayer(activeLayers.lineId)) {
        map.moveLayer(activeLayers.lineId, beforeLabelId);
      }
    } catch {
      // ignore if mid-style transition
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

    const enterHandlers: Array<{ layerId: string; fn: () => void }> = [];
    const leaveHandlers: Array<{ layerId: string; fn: () => void }> = [];

    for (const region of LOCATION_REGIONS) {
      const { fillId } = getRegionIds(region.id);
      const onEnter = () => {
        stateRef.current.onHoverRegion(region.id);
      };
      const onLeave = () => {
        stateRef.current.onHoverRegion(null);
      };

      map.on('mouseenter', fillId, onEnter);
      map.on('mouseleave', fillId, onLeave);

      enterHandlers.push({ layerId: fillId, fn: onEnter });
      leaveHandlers.push({ layerId: fillId, fn: onLeave });
    }

    const handleCanvasClick = () => {
      stateRef.current.onMapBackgroundClick();
    };

    map.on('click', handleCanvasClick);
    map.on('style.load', handleStyleLoad);
    map.on('load', handleStyleLoad);

    return () => {
      map.off('click', handleCanvasClick);
      map.off('style.load', handleStyleLoad);
      map.off('load', handleStyleLoad);
      for (const h of enterHandlers) map.off('mouseenter', h.layerId, h.fn);
      for (const h of leaveHandlers) map.off('mouseleave', h.layerId, h.fn);
    };
  }, [map, onMapReady, syncLayers]);

  useEffect(() => {
    syncLayers();
  }, [selectedRegion, hoveredRegionId, theme, mapMode, syncLayers]);

  return null;
}

function AppleMapPin({
  topColor,
  bottomColor,
  active,
  regionId,
}: {
  topColor: string;
  bottomColor: string;
  active: boolean;
  regionId: LocationRegionId;
}) {
  const gradId = `apple-pin-grad-${regionId}`;
  return (
    <span className="relative flex flex-col items-center">
      {active && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: bottomColor }}
          className="absolute bottom-[-3px] h-3.5 w-3.5 animate-ping rounded-full opacity-35 motion-reduce:hidden"
        />
      )}
      <svg
        width={active ? 30 : 24}
        height={active ? 36 : 30}
        viewBox="0 0 32 40"
        fill="none"
        aria-hidden="true"
        className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.32)] transition-transform duration-200 ease-out"
      >
        <defs>
          <linearGradient id={gradId} x1="16" y1="2" x2="16" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={topColor} />
            <stop offset="100%" stopColor={bottomColor} />
          </linearGradient>
        </defs>
        <path
          d="M16 2C8.82 2 3 7.82 3 15C3 24.1 13.78 35.42 15.27 36.93C15.67 37.34 16.33 37.34 16.73 36.93C18.22 35.42 29 24.1 29 15C29 7.82 23.18 2 16 2Z"
          fill={`url(#${gradId})`}
          stroke="#ffffff"
          strokeWidth="2.4"
        />
        <circle cx="16" cy="14.5" r="5.2" fill="#ffffff" />
      </svg>
    </span>
  );
}

const CAMERA_EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);
const CAMERA_TRANSITION_MS = 1050;
const CARD_EXIT_DURATION_MS = 200;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface MapViewState {
  center: [number, number];
  zoom: number;
}

export default function LocationMapSection() {
  const { theme, language, t } = usePreferences();
  const managed=usePortfolioManagement();
  const labels = useMemo(() => getAppleMapControlLabels(language), [language]);
  const mapRef = useRef<MapLibreGL.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  // Strictly decoupled state: selectedRegion (address/highlight), activePopup (landmark card), mapView (camera)
  const [selectedRegion, setSelectedRegion] = useState<LocationRegionId>(
    DEFAULT_SELECTED_REGION_ID
  );
  const [activePopup, setActivePopup] = useState<LocationRegionId | null>(null);
  const [renderedPopup, setRenderedPopup] = useState<LocationRegionId | null>(null);
  const [isPopupExiting, setIsPopupExiting] = useState(false);
  const [hoveredRegionId, setHoveredRegionId] = useState<LocationRegionId | null>(null);
  const [cardPhotoLoaded, setCardPhotoLoaded] = useState(false);
  const [mapMode, setMapMode] = useState<AppleMapMode>('standard');
  const [is3d, setIs3d] = useState(false);
  const [mapView, setMapView] = useState<MapViewState>(() => ({
    center: DUAL_REGION_VIEWPORT.center,
    zoom:
      typeof window !== 'undefined' && window.innerWidth < 640
        ? DUAL_REGION_VIEWPORT.mobileZoom
        : DUAL_REGION_VIEWPORT.desktopZoom,
  }));
  const [libertySpec, setLibertySpec] = useState<MapLibreGL.StyleSpecification | null>(
    () => libertySpecCache
  );
  const [shouldMountMap, setShouldMountMap] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#location'
  );
  const mapInnerRef = useRef<HTMLDivElement | null>(null);

  const isCompactInitial =
    typeof window !== 'undefined' && window.innerWidth < 640;

  const hasUserInteractedRef = useRef(false);

  const closePopup = useCallback(() => {
    setActivePopup(null);
  }, []);

  // Synchronize smooth 270ms enter / 200ms exit transition for the floating landmark card
  useEffect(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    if (activePopup) {
      setRenderedPopup(activePopup);
      setIsPopupExiting(false);
      return;
    }

    if (!renderedPopup) return;
    if (prefersReducedMotion()) {
      setRenderedPopup(null);
      setIsPopupExiting(false);
      return;
    }

    setIsPopupExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      setRenderedPopup(null);
      setIsPopupExiting(false);
      exitTimerRef.current = null;
    }, CARD_EXIT_DURATION_MS);
  }, [activePopup, renderedPopup]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setCardPhotoLoaded(false);
  }, [renderedPopup]);

  useEffect(() => {
    if (!activePopup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePopup();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePopup, closePopup]);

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
      { rootMargin: '360px 0px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [shouldMountMap]);

  useEffect(() => {
    if (!shouldMountMap || libertySpec) return;
    let cancelled = false;
    void fetchLibertySpec().then((spec) => {
      if (!cancelled && spec) setLibertySpec(spec);
    });
    return () => {
      cancelled = true;
    };
  }, [shouldMountMap, libertySpec]);

  const appleLightStyle = useMemo(
    () =>
      libertySpec
        ? transformLibertyToAppleMapsStyle(libertySpec, 'light')
        : FALLBACK_LIGHT_STYLE_URL,
    [libertySpec]
  );

  const appleDarkStyle = useMemo(
    () =>
      libertySpec
        ? transformLibertyToAppleMapsStyle(libertySpec, 'dark')
        : FALLBACK_DARK_STYLE_URL,
    [libertySpec]
  );

  const satelliteStyle = useMemo(() => buildSatelliteHybridStyle(), []);

  const mapStyles = useMemo(
    () =>
      mapMode === 'satellite'
        ? { light: satelliteStyle, dark: satelliteStyle }
        : { light: appleLightStyle, dark: appleDarkStyle },
    [mapMode, satelliteStyle, appleLightStyle, appleDarkStyle]
  );

  const fitBothRegions = useCallback((duration = CAMERA_TRANSITION_MS) => {
    const map = mapRef.current;
    if (!map) return;
    const isCompact = typeof window !== 'undefined' && window.innerWidth < 640;
    const effectiveDuration = prefersReducedMotion() ? 0 : duration;
    try {
      map.stop();
      map.fitBounds(DUAL_REGION_VIEWPORT.bounds, {
        padding: isCompact
          ? { top: 64, bottom: 76, left: 38, right: 48 }
          : { top: 72, bottom: 82, left: 56, right: 76 },
        maxZoom: 8.5,
        duration: effectiveDuration,
        easing: CAMERA_EASE_OUT,
      });
    } catch {
      // ignore if container not yet measured
    }
  }, []);

  const zoomToRegion = useCallback((regionId: LocationRegionId) => {
    const map = mapRef.current;
    if (!map) return;
    const region = getLocationRegionById(regionId);
    const isCompact = typeof window !== 'undefined' && window.innerWidth < 640;
    const duration = prefersReducedMotion() ? 0 : CAMERA_TRANSITION_MS;
    try {
      map.stop();
      map.fitBounds(region.bbox, {
        padding: isCompact
          ? { top: 68, bottom: 78, left: 42, right: 52 }
          : { top: 74, bottom: 86, left: 68, right: 84 },
        maxZoom: regionId === 'yogyakarta' ? 9.6 : 9.4,
        duration,
        easing: CAMERA_EASE_OUT,
      });
    } catch {
      // ignore if container not yet measured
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
      const syncMapView = () => {
        const c = map.getCenter();
        setMapView({
          center: [Number(c.lng.toFixed(5)), Number(c.lat.toFixed(5))],
          zoom: Number(map.getZoom().toFixed(2)),
        });
      };
      map.on('dragstart', markInteracted);
      map.on('zoomstart', markInteracted);
      map.on('moveend', syncMapView);
      window.requestAnimationFrame(() => {
        if (map.loaded()) {
          fitBothRegions(0);
          syncMapView();
        } else {
          map.once('load', () => {
            fitBothRegions(0);
            syncMapView();
          });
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
      if (
        !hasUserInteractedRef.current &&
        nextWidth > 0 &&
        Math.abs(nextWidth - lastWidth) > 8
      ) {
        lastWidth = nextWidth;
        window.requestAnimationFrame(() => {
          fitBothRegions(0);
        });
      }
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, [fitBothRegions]);

  const handleZoomIn = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    hasUserInteractedRef.current = true;
    map.stop();
    map.easeTo({
      zoom: Math.min(map.getZoom() + 0.9, 16),
      duration: prefersReducedMotion() ? 0 : 280,
      easing: CAMERA_EASE_OUT,
    });
  }, []);

  const handleZoomOut = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    hasUserInteractedRef.current = true;
    map.stop();
    map.easeTo({
      zoom: Math.max(map.getZoom() - 0.9, 4),
      duration: prefersReducedMotion() ? 0 : 280,
      easing: CAMERA_EASE_OUT,
    });
  }, []);

  const handleToggle3d = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    setIs3d((prev) => {
      const next = !prev;
      map.stop();
      map.easeTo({
        pitch: next ? 44 : 0,
        bearing: next ? -12 : 0,
        duration: prefersReducedMotion() ? 0 : 500,
        easing: CAMERA_EASE_OUT,
      });
      return next;
    });
  }, []);

  const handleRecenter = useCallback(() => {
    hasUserInteractedRef.current = false;
    setIs3d(false);
    closePopup();
    const map = mapRef.current;
    if (map) {
      map.stop();
      map.easeTo({
        pitch: 0,
        bearing: 0,
        duration: prefersReducedMotion() ? 0 : 240,
      });
    }
    fitBothRegions(CAMERA_TRANSITION_MS);
  }, [closePopup, fitBothRegions]);

  const activeRegionSpec = getLocationRegionById(selectedRegion);
  const selectedColors = REGION_PALETTE[selectedRegion][theme];
  const selectedCoords = formatRegionCoordinates(activeRegionSpec.landmark.coordinates);
  const activeCardRegion = renderedPopup ? getLocationRegionById(renderedPopup) : null;
  const activeCardColors = activeCardRegion ? REGION_PALETTE[activeCardRegion.id][theme] : null;

  const regionRows: Array<{
    id: LocationRegionId;
    label: string;
    value: string;
    coords: string;
    icon: typeof Home;
  }> = [
    {
      id: 'cilacap',
      label: t.map.address1Label,
      value: t.map.address1Value,
      coords: formatRegionCoordinates(LOCATION_REGIONS[0].landmark.coordinates),
      icon: Home,
    },
    {
      id: 'yogyakarta',
      label: t.map.address2Label,
      value: t.map.address2Value,
      coords: formatRegionCoordinates(LOCATION_REGIONS[1].landmark.coordinates),
      icon: GraduationCap,
    },
  ];

  // Right-hand Address 1 / Address 2: close any open card, highlight region, smoothly zoom — NEVER open popup
  const handleSelectAddress = useCallback(
    (regionId: LocationRegionId) => {
      announceAxonDetail({id:"map-"+regionId});
      hasUserInteractedRef.current = true;
      closePopup();
      setSelectedRegion(regionId);
      zoomToRegion(regionId);
    },
    [closePopup, zoomToRegion]
  );

  // Label / Pin click inside map: toggle landmark popup ONLY — preserve current camera position & zoom
  const handleTogglePinPopup = useCallback((regionId: LocationRegionId) => {
    announceAxonDetail({id:"map-"+regionId});
    setSelectedRegion(regionId);
    setActivePopup((prev) => (prev === regionId ? null : regionId));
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
              onClick={handleRecenter}
              className="liquid-glass-pill-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-[var(--text-ink)] uppercase transition-colors duration-150 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
              {t.map.recenterMap}
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-stretch">
          {/* iOS / macOS Apple Maps Interactive Canvas */}
          <div
            ref={mapContainerRef}
            data-testid="location-map-canvas"
            data-selected-region={selectedRegion}
            data-active-popup={activePopup ?? 'none'}
            data-map-zoom={mapView.zoom}
            data-map-mode={mapMode}
            className="apple-maps-shell liquid-glass-card relative h-[440px] overflow-hidden rounded-[28px] p-1.5 sm:h-[460px] lg:col-span-7 lg:h-full lg:min-h-[470px]"
          >
            <div
              ref={mapInnerRef}
              className="relative h-full w-full overflow-hidden rounded-[22px] border border-black/8 dark:border-white/10"
            >
              {shouldMountMap ? (
                <Map
                  ref={mapRef}
                  theme={theme}
                  styles={mapStyles}
                  center={DUAL_REGION_VIEWPORT.center}
                  zoom={
                    isCompactInitial
                      ? DUAL_REGION_VIEWPORT.mobileZoom
                      : DUAL_REGION_VIEWPORT.desktopZoom
                  }
                  pitch={0}
                  bearing={0}
                  scrollZoom={false}
                  attributionControl={false}
                  className="h-full w-full"
                >
                  <RegionBoundaryOverlay
                    selectedRegion={selectedRegion}
                    hoveredRegionId={hoveredRegionId}
                    theme={theme}
                    mapMode={mapMode}
                    onMapBackgroundClick={closePopup}
                    onHoverRegion={setHoveredRegionId}
                    onMapReady={handleMapReady}
                  />

                  {LOCATION_REGIONS.map((region) => {
                    const isSelected = region.id === selectedRegion;
                    const isHovered = region.id === hoveredRegionId;
                    const isPopupOpen = activePopup === region.id;
                    const colors = REGION_PALETTE[region.id][theme];
                    const tooltipText =
                      region.id === 'cilacap'
                        ? t.map.cilacapTooltip
                        : t.map.yogyakartaTooltip;

                    return (
                      <MapMarker
                        key={region.id}
                        longitude={region.landmark.coordinates[0]}
                        latitude={region.landmark.coordinates[1]}
                        anchor="bottom"
                        onMouseEnter={() => setHoveredRegionId(region.id)}
                        onMouseLeave={() =>
                          setHoveredRegionId((prev) => (prev === region.id ? null : prev))
                        }
                      >
                        <MarkerContent
                          className={`flex flex-col items-center ${isSelected || isHovered || isPopupOpen ? 'z-20' : 'z-10'}`}
                        >
                          <button
                            type="button"
                            data-testid={`location-region-label-${region.id}`}
                            data-region={region.id}
                            data-selected={isSelected ? 'true' : 'false'}
                            data-hovered={isHovered ? 'true' : 'false'}
                            aria-pressed={isPopupOpen}
                            aria-label={`${region.pinLabel} — ${region.landmark.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.nativeEvent.stopPropagation();
                              handleTogglePinPopup(region.id);
                            }}
                            onFocus={() => setHoveredRegionId(region.id)}
                            onBlur={() =>
                              setHoveredRegionId((prev) => (prev === region.id ? null : prev))
                            }
                            className="apple-maps-region-trigger flex cursor-pointer flex-col items-center gap-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1"
                          >
                            {/* Visual capsule scales softly (1.04) inside stable hitbox button — zero hover flicker */}
                            <span
                              className={`apple-maps-glass-pill apple-maps-region-capsule inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.02em] whitespace-nowrap ${
                                isSelected || isPopupOpen
                                  ? 'text-[var(--text-ink)] ring-1 ring-white/90 dark:ring-white/30'
                                  : 'text-[var(--text-ink)]/92'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                style={{ backgroundColor: colors.dot }}
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                              />
                              <span>{region.pinLabel}</span>
                            </span>

                            <AppleMapPin
                              topColor={colors.pinTop}
                              bottomColor={colors.pinBottom}
                              active={isSelected || isHovered || isPopupOpen}
                              regionId={region.id}
                            />
                            <span className="sr-only">{tooltipText}</span>
                          </button>
                        </MarkerContent>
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

              {/* Top-left iOS / macOS Liquid Glass Map / Satellite segmented switch */}
              <div
                role="group"
                aria-label={labels.mapModeAria}
                className="apple-maps-glass-pill absolute top-3 left-3 z-20 inline-flex items-center gap-0.5 rounded-full p-1"
              >
                <button
                  type="button"
                  data-testid="location-mode-standard"
                  aria-pressed={mapMode === 'standard'}
                  onClick={() => setMapMode('standard')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[-0.01em] transition-all duration-150 ${
                    mapMode === 'standard'
                      ? 'bg-[var(--text-ink)] text-[var(--bg-page)] shadow-sm'
                      : 'text-[var(--text-ink)]/75 hover:text-[var(--text-ink)]'
                  }`}
                >
                  <MapIcon className="h-3 w-3 shrink-0" />
                  <span>{labels.standard}</span>
                </button>
                <button
                  type="button"
                  data-testid="location-mode-satellite"
                  aria-pressed={mapMode === 'satellite'}
                  onClick={() => setMapMode('satellite')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[-0.01em] transition-all duration-150 ${
                    mapMode === 'satellite'
                      ? 'bg-[var(--text-ink)] text-[var(--bg-page)] shadow-sm'
                      : 'text-[var(--text-ink)]/75 hover:text-[var(--text-ink)]'
                  }`}
                >
                  <Globe2 className="h-3 w-3 shrink-0" />
                  <span>{labels.satellite}</span>
                </button>
              </div>

              {/* Top-right macOS / iPhone Apple Maps floating Liquid Glass control stack */}
              <div className="absolute top-3 right-3 z-20 flex flex-col items-center gap-2">
                <div className="apple-maps-glass-pill flex flex-col overflow-hidden rounded-[14px]">
                  <button
                    type="button"
                    data-testid="location-zoom-in"
                    aria-label={labels.zoomIn}
                    title={labels.zoomIn}
                    onClick={handleZoomIn}
                    className="grid h-8 w-8 cursor-pointer place-items-center text-[var(--text-ink)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
                  </button>
                  <span
                    aria-hidden="true"
                    className="mx-1.5 h-px bg-black/10 dark:bg-white/12"
                  />
                  <button
                    type="button"
                    data-testid="location-zoom-out"
                    aria-label={labels.zoomOut}
                    title={labels.zoomOut}
                    onClick={handleZoomOut}
                    className="grid h-8 w-8 cursor-pointer place-items-center text-[var(--text-ink)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Minus className="h-3.5 w-3.5 stroke-[2.2]" />
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="location-toggle-3d"
                  aria-pressed={is3d}
                  onClick={handleToggle3d}
                  className={`apple-maps-glass-pill grid h-8 w-8 cursor-pointer place-items-center rounded-[12px] text-[10.5px] font-bold tracking-tight transition-colors ${
                    is3d
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-ink)] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {is3d ? labels.toggle2d : labels.toggle3d}
                </button>

                <button
                  type="button"
                  data-testid="location-mini-recenter"
                  aria-label={labels.recenter}
                  title={labels.recenter}
                  onClick={handleRecenter}
                  className="apple-maps-glass-pill grid h-8 w-8 cursor-pointer place-items-center rounded-[12px] text-[var(--text-ink)] transition-colors hover:text-[var(--accent)]"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Floating Liquid Glass Landmark Card (opens ONLY via pin/label click; 270ms enter / 200ms exit) */}
              {activeCardRegion && activeCardColors && (
                <article
                  key={activeCardRegion.id}
                  data-testid="location-landmark-card"
                  data-landmark-region={activeCardRegion.id}
                  aria-label={managed.field('locations',activeCardRegion.id,'name',activeCardRegion.landmark.name)}
                  onClick={(e) => e.stopPropagation()}
                  className={`apple-maps-landmark-card absolute inset-x-2.5 bottom-2.5 z-30 flex flex-col gap-2 rounded-[20px] p-2.5 text-[var(--text-ink)] sm:inset-x-auto sm:bottom-3 sm:left-3 sm:w-[436px] sm:max-w-[calc(100%-64px)] sm:rounded-[22px] sm:p-3 ${
                    isPopupExiting
                      ? 'apple-maps-landmark-card-exit'
                      : 'apple-maps-landmark-card-enter'
                  }`}
                >
                  {/* Close button */}
                  <button
                    type="button"
                    data-testid="location-landmark-close"
                    onClick={closePopup}
                    aria-label={language === 'id' ? 'Tutup kartu landmark' : 'Close landmark card'}
                    className="absolute top-2.5 right-2.5 z-10 grid h-6.5 w-6.5 cursor-pointer place-items-center rounded-full border border-black/10 bg-white/88 text-[#141210] shadow-sm transition-colors hover:bg-[var(--accent)] hover:text-white dark:border-white/15 dark:bg-[#191c22]/88 dark:text-[#f3f1ed]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  {/* 1. Fixed 1:1 square landmark photo (zero layout shift) + concise details & CTA */}
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[13px] border border-black/10 bg-[var(--bg-muted)] sm:h-[92px] sm:w-[92px] dark:border-white/12">
                      {!cardPhotoLoaded && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 animate-pulse bg-black/[0.06] dark:bg-white/[0.08]"
                        />
                      )}
                      <img
                        key={managed.field('locations',activeCardRegion.id,'photoUrl',activeCardRegion.landmark.photoUrl)}
                        src={managed.field('locations',activeCardRegion.id,'photoUrl',activeCardRegion.landmark.photoUrl)||activeCardRegion.landmark.photoUrl}
                        alt={managed.field('locations',activeCardRegion.id,'name',activeCardRegion.landmark.name)}
                        referrerPolicy="no-referrer"
                        onLoad={() => setCardPhotoLoaded(true)}
                        className={`h-full w-full object-cover transition-opacity duration-200 ${
                          cardPhotoLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </div>

                    <div className="min-w-0 flex-1 pr-6">
                      {/* 2. Landmark name */}
                      <h4
                        data-testid="location-landmark-name"
                        className="font-ea-display text-[14.5px] leading-tight font-extrabold tracking-[-0.02em] text-[var(--text-ink)]"
                      >
                        {managed.field('locations',activeCardRegion.id,'name',activeCardRegion.landmark.name)}
                      </h4>

                      {/* 3. Region name */}
                      <p
                        data-testid="location-landmark-region"
                        style={{ color: activeCardColors.stroke }}
                        className="mt-0.5 text-[10.5px] font-semibold"
                      >
                        {managed.field('locations',activeCardRegion.id,'regionLabel',activeCardRegion.landmark.regionLabel[language]??activeCardRegion.landmark.regionLabel.en)}
                      </p>

                      {/* 4. Two-sentence history description */}
                      <p
                        data-testid="location-landmark-history"
                        className="mt-1 text-[10.5px] leading-[1.38] text-[var(--text-muted)] sm:text-[11px]"
                      >
                        {managed.field('locations',activeCardRegion.id,'history',activeCardRegion.landmark.history[language]??activeCardRegion.landmark.history.en)}
                      </p>
                    </div>
                  </div>

                  {/* 5. Button: Buka di Google Maps (exact paired landmark URL) */}
                  <a
                    href={managed.field('locations',activeCardRegion.id,'mapsUrl',activeCardRegion.landmark.mapsUrl)||activeCardRegion.landmark.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="location-landmark-maps-btn"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.04em] text-white shadow-[0_8px_18px_-10px_rgba(255,72,41,0.65)] transition-opacity duration-150 hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1"
                  >
                    <span>{t.map.openGoogleMaps}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </article>
              )}

              {/* Bottom-left compact Apple Maps active region pill (hidden while landmark card is open) */}
              <div
                className={`apple-maps-glass-pill absolute bottom-3 left-3 z-20 max-w-[calc(100%-24px)] items-center gap-2.5 rounded-[16px] py-1.5 pr-1.5 pl-3 sm:max-w-[calc(100%-84px)] ${
                  activeCardRegion ? 'hidden' : 'flex'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: selectedColors.dot }}
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/80 dark:ring-white/20"
                />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[11.5px] font-semibold text-[var(--text-ink)]">
                    {managed.field('locations',activeRegionSpec.id,'name',activeRegionSpec.landmark.name)}
                  </p>
                  <p className="font-ea-mono truncate text-[9.5px] text-[var(--text-muted)] tabular-nums">
                    {selectedCoords}
                  </p>
                </div>
                <a
                  href={managed.field('locations',activeRegionSpec.id,'mapsUrl',activeRegionSpec.landmark.mapsUrl)||activeRegionSpec.landmark.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${labels.openShort} ${managed.field('locations',activeRegionSpec.id,'name',activeRegionSpec.landmark.name)}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--text-ink)] text-[var(--bg-page)] transition-transform duration-150 hover:scale-105 hover:bg-[var(--accent)] hover:text-white"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* iOS / macOS Apple Maps Place Sheet Card */}
          <div
            data-testid="location-address-card"
            className="liquid-glass-card flex flex-col justify-between gap-6 rounded-[28px] p-6 sm:p-7 lg:col-span-5"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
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
                <span
                  style={{ backgroundColor: selectedColors.tintBg, color: selectedColors.stroke }}
                  className="font-ea-mono inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tabular-nums"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: selectedColors.dot }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  {activeRegionSpec.pinLabel}
                </span>
              </div>

              {/* iOS Settings-inspired grouped liquid glass region selector */}
              <div
                data-testid="location-address-lines"
                role="radiogroup"
                aria-label={t.map.addressHeading}
                className="liquid-glass-subcard divide-y divide-[var(--border-line)] overflow-hidden rounded-[20px]"
              >
                {regionRows.map((row) => {
                  const isSelected = row.id === selectedRegion;
                  const colors = REGION_PALETTE[row.id][theme];
                  const IconComp = row.icon;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-testid={`location-row-${row.id}`}
                      data-selected={isSelected ? 'true' : 'false'}
                      onClick={() => handleSelectAddress(row.id)}
                      className={`flex w-full cursor-pointer items-center gap-3.5 px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${
                        isSelected
                          ? 'bg-[var(--bg-muted)]/75'
                          : 'hover:bg-[var(--bg-muted)]/40'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={
                          isSelected
                            ? {
                                background: `linear-gradient(180deg, ${colors.pinTop}, ${colors.pinBottom})`,
                                color: '#ffffff',
                              }
                            : {
                                backgroundColor: colors.tintBg,
                                color: colors.stroke,
                              }
                        }
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_12px_-6px_rgba(0,0,0,0.22)] transition-transform duration-150"
                      >
                        <IconComp className="h-4.5 w-4.5" />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            className="font-ea-mono whitespace-nowrap text-[10px] font-semibold tracking-[0.14em] uppercase"
                            style={{ color: isSelected ? colors.stroke : 'var(--text-muted)' }}
                          >
                            {row.label}
                          </span>
                          <span className="font-ea-mono whitespace-nowrap text-[9.5px] text-[var(--text-muted)]/80 tabular-nums">
                            <span className="hidden sm:inline">· </span>
                            {row.coords}
                          </span>
                        </span>
                        <span
                          className={`mt-0.5 block text-[14px] leading-[1.38] ${
                            isSelected
                              ? 'font-semibold text-[var(--text-ink)]'
                              : 'font-medium text-[var(--text-ink)]/88'
                          }`}
                        >
                          {row.value}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        style={
                          isSelected
                            ? { backgroundColor: colors.dot, borderColor: colors.dot }
                            : undefined
                        }
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all duration-150 ${
                          isSelected
                            ? 'text-white scale-100'
                            : 'border-[var(--border-strong)] bg-transparent text-transparent scale-95'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between px-1 text-[11px] text-[var(--text-muted)]">
                <span>{labels.regionHint}</span>
                <span className="font-ea-mono tabular-nums">{selectedCoords}</span>
              </div>
            </div>

            <div className="border-t border-[var(--border-line)] pt-5">
              <a
                href={managed.field('locations',activeRegionSpec.id,'mapsUrl',activeRegionSpec.landmark.mapsUrl)||activeRegionSpec.landmark.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="location-google-maps-btn"
                data-region={activeRegionSpec.id}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-[11.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_26px_-10px_rgba(255,72,41,0.55)] transition-all duration-150 hover:opacity-92 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
              >
                <span>{t.map.openGoogleMaps}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
