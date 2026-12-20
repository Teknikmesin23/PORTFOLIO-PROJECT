import type { StyleSpecification } from 'maplibre-gl';
import type { SupportedLanguage } from '@/src/data/translations';

export type AppleMapMode = 'standard' | 'satellite';

export const LIBERTY_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
export const FALLBACK_LIGHT_STYLE_URL =
  'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';
export const FALLBACK_DARK_STYLE_URL =
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export const ESRI_IMAGERY_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
export const ESRI_REFERENCE_LABELS_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

const APPLE_PALETTES = {
  light: {
    land: '#f4f1ea',
    water: '#a5d6ff',
    waterLine: '#8bc4f7',
    park: '#c2e9bb',
    wood: '#b6e3ad',
    residential: '#ece8df',
    hospital: '#f9e3e6',
    school: '#f2e8d2',
    pitch: '#b9e3b5',
    motorwayFill: '#ffcb66',
    motorwayCasing: '#df9c38',
    trunkFill: '#ffe399',
    trunkCasing: '#d9b56a',
    primaryFill: '#ffffff',
    primaryCasing: '#d7d1c6',
    secondaryFill: '#fcfbf8',
    secondaryCasing: '#dfd9cf',
    boundary: '#8e8e93',
    textPrimary: '#1f242b',
    textSecondary: '#4b5563',
    textWater: '#2b6cb0',
    halo: '#ffffff',
    haloWater: '#cbe7ff',
    building: '#e7e2d8',
  },
  dark: {
    land: '#1c1f24',
    water: '#15283e',
    waterLine: '#1d3755',
    park: '#1b3528',
    wood: '#182f23',
    residential: '#22262d',
    hospital: '#312329',
    school: '#2b2922',
    pitch: '#1d382a',
    motorwayFill: '#a67432',
    motorwayCasing: '#2a2217',
    trunkFill: '#7a5c32',
    trunkCasing: '#262119',
    primaryFill: '#323842',
    primaryCasing: '#1b1e24',
    secondaryFill: '#292e36',
    secondaryCasing: '#1b1e24',
    boundary: '#636973',
    textPrimary: '#f2f4f7',
    textSecondary: '#b4bcc8',
    textWater: '#84b8eb',
    halo: '#12151a',
    haloWater: '#102033',
    building: '#262a32',
  },
} as const;

export function buildSatelliteHybridStyle(): StyleSpecification {
  return {
    version: 8,
    name: 'Apple Hybrid Satellite',
    sources: {
      'esri-imagery': {
        type: 'raster',
        tiles: [ESRI_IMAGERY_TILES],
        tileSize: 256,
        maxzoom: 18,
        attribution: 'Imagery © Esri',
      },
      'esri-labels': {
        type: 'raster',
        tiles: [ESRI_REFERENCE_LABELS_TILES],
        tileSize: 256,
        maxzoom: 18,
      },
    },
    layers: [
      {
        id: 'satellite-background',
        type: 'background',
        paint: { 'background-color': '#102133' },
      },
      {
        id: 'satellite-imagery',
        type: 'raster',
        source: 'esri-imagery',
        paint: {
          'raster-saturation': 0.08,
          'raster-contrast': 0.06,
          'raster-brightness-min': 0.02,
          'raster-fade-duration': 200,
        },
      },
      {
        id: 'satellite-labels',
        type: 'raster',
        source: 'esri-labels',
        paint: {
          'raster-opacity': 0.92,
          'raster-fade-duration': 180,
        },
      },
    ],
  };
}

/**
 * Clones an OpenFreeMap Liberty vector style spec and applies an authentic
 * iOS / macOS Apple Maps palette (cerulean water, warm alabaster or deep
 * graphite land, soft botanical greens, refined amber highways, crisp labels).
 */
export function transformLibertyToAppleMapsStyle(
  baseSpec: StyleSpecification,
  theme: 'light' | 'dark'
): StyleSpecification {
  const palette = APPLE_PALETTES[theme];
  const cloned = JSON.parse(JSON.stringify(baseSpec)) as StyleSpecification;
  cloned.name = theme === 'dark' ? 'Apple Maps Dark' : 'Apple Maps Standard';

  for (const layer of cloned.layers) {
    const id = layer.id.toLowerCase();
    const paint = (layer.paint ?? {}) as Record<string, unknown>;

    if (layer.type === 'background') {
      paint['background-color'] = palette.land;
      layer.paint = paint;
      continue;
    }

    if (layer.type === 'raster' && id.includes('ne2_shaded')) {
      // Soft Natural Earth shaded relief for Central Java mountains & volcanoes
      paint['raster-opacity'] = theme === 'dark' ? 0.14 : 0.28;
      paint['raster-brightness-min'] = theme === 'dark' ? 0.1 : 0.45;
      layer.paint = paint;
      continue;
    }

    if (layer.type === 'fill') {
      if (id === 'water' || id.startsWith('water_')) {
        paint['fill-color'] = palette.water;
      } else if (id.includes('park')) {
        paint['fill-color'] = palette.park;
        paint['fill-opacity'] = theme === 'dark' ? 0.72 : 0.85;
      } else if (id.includes('wood') || id.includes('forest') || id.includes('grass')) {
        paint['fill-color'] = palette.wood;
        paint['fill-opacity'] = theme === 'dark' ? 0.55 : 0.5;
      } else if (id.includes('residential') || id.includes('suburb') || id.includes('commercial')) {
        paint['fill-color'] = palette.residential;
        paint['fill-opacity'] = theme === 'dark' ? 0.5 : 0.55;
      } else if (id.includes('hospital')) {
        paint['fill-color'] = palette.hospital;
      } else if (id.includes('school')) {
        paint['fill-color'] = palette.school;
      } else if (id.includes('pitch') || id.includes('track')) {
        paint['fill-color'] = palette.pitch;
      } else if (id.includes('building')) {
        paint['fill-color'] = palette.building;
      }
      layer.paint = paint;
      continue;
    }

    if (layer.type === 'fill-extrusion' && id.includes('building')) {
      paint['fill-extrusion-color'] = palette.building;
      paint['fill-extrusion-opacity'] = theme === 'dark' ? 0.75 : 0.82;
      layer.paint = paint;
      continue;
    }

    if (layer.type === 'line') {
      if (id.includes('waterway') || id.includes('river')) {
        paint['line-color'] = palette.waterLine;
      } else if (id.includes('motorway_casing') || id.includes('motorway_link_casing')) {
        paint['line-color'] = palette.motorwayCasing;
      } else if (id.includes('motorway')) {
        paint['line-color'] = palette.motorwayFill;
      } else if (id.includes('trunk_casing')) {
        paint['line-color'] = palette.trunkCasing;
      } else if (id.includes('trunk')) {
        paint['line-color'] = palette.trunkFill;
      } else if (id.includes('primary_casing')) {
        paint['line-color'] = palette.primaryCasing;
      } else if (id.includes('primary')) {
        paint['line-color'] = palette.primaryFill;
      } else if (id.includes('secondary_casing') || id.includes('tertiary_casing')) {
        paint['line-color'] = palette.secondaryCasing;
      } else if (id.includes('secondary') || id.includes('tertiary') || id.includes('minor') || id.includes('service')) {
        paint['line-color'] = palette.secondaryFill;
      } else if (id.includes('boundary')) {
        paint['line-color'] = palette.boundary;
        paint['line-opacity'] = theme === 'dark' ? 0.35 : 0.42;
      } else if (id.includes('park_outline')) {
        paint['line-color'] = palette.park;
        paint['line-opacity'] = 0.5;
      }
      layer.paint = paint;
      continue;
    }

    if (layer.type === 'symbol') {
      const hasText = Boolean(
        layer.layout && typeof layer.layout === 'object' && 'text-field' in layer.layout
      );
      if (!hasText) continue;

      if (id.includes('water')) {
        paint['text-color'] = palette.textWater;
        paint['text-halo-color'] = palette.haloWater;
        paint['text-halo-width'] = 1.4;
      } else if (id.includes('city') || id.includes('capital') || id.includes('state') || id.includes('country')) {
        paint['text-color'] = palette.textPrimary;
        paint['text-halo-color'] = palette.halo;
        paint['text-halo-width'] = theme === 'dark' ? 1.8 : 2.1;
      } else {
        paint['text-color'] = palette.textSecondary;
        paint['text-halo-color'] = palette.halo;
        paint['text-halo-width'] = 1.5;
      }
      layer.paint = paint;
    }
  }

  return cloned;
}

export function findFirstLabelLayerId(map: {
  getStyle?: () => { layers?: Array<{ id: string; type: string; layout?: Record<string, unknown> }> } | undefined;
}): string | undefined {
  const layers = map.getStyle?.()?.layers;
  if (!layers) return undefined;
  for (const layer of layers) {
    if (
      layer.type === 'symbol' &&
      layer.layout &&
      'text-field' in layer.layout &&
      !layer.id.toLowerCase().includes('poi')
    ) {
      return layer.id;
    }
  }
  return undefined;
}

export function formatRegionCoordinates(point: [number, number]): string {
  const [lng, lat] = point;
  const latDir = lat < 0 ? 'S' : 'N';
  const lngDir = lng < 0 ? 'W' : 'E';
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

export interface AppleMapControlLabels {
  standard: string;
  satellite: string;
  zoomIn: string;
  zoomOut: string;
  toggle3d: string;
  toggle2d: string;
  recenter: string;
  regionHint: string;
  openShort: string;
  mapModeAria: string;
}

const APPLE_MAP_LABELS: Record<SupportedLanguage, AppleMapControlLabels> = {
  en: {
    standard: 'Map',
    satellite: 'Satellite',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    toggle3d: '3D',
    toggle2d: '2D',
    recenter: 'Fit both regions',
    regionHint: 'Selected region',
    openShort: 'Open',
    mapModeAria: 'Map appearance',
  },
  id: {
    standard: 'Peta',
    satellite: 'Satelit',
    zoomIn: 'Perbesar',
    zoomOut: 'Perkecil',
    toggle3d: '3D',
    toggle2d: '2D',
    recenter: 'Tampilkan kedua wilayah',
    regionHint: 'Wilayah dipilih',
    openShort: 'Buka',
    mapModeAria: 'Tampilan peta',
  },
  'zh-CN': {
    standard: '地图',
    satellite: '卫星',
    zoomIn: '放大',
    zoomOut: '缩小',
    toggle3d: '3D',
    toggle2d: '2D',
    recenter: '显示两处区域',
    regionHint: '当前区域',
    openShort: '打开',
    mapModeAria: '地图模式',
  },
  ja: {
    standard: 'マップ',
    satellite: '航空写真',
    zoomIn: '拡大',
    zoomOut: '縮小',
    toggle3d: '3D',
    toggle2d: '2D',
    recenter: '両地域を表示',
    regionHint: '選択中の地域',
    openShort: '開く',
    mapModeAria: 'マップ表示',
  },
  ko: {
    standard: '지도',
    satellite: '위성',
    zoomIn: '확대',
    zoomOut: '축소',
    toggle3d: '3D',
    toggle2d: '2D',
    recenter: '두 지역 보기',
    regionHint: '선택된 지역',
    openShort: '열기',
    mapModeAria: '지도 모드',
  },
  ru: {
    standard: 'Карта',
    satellite: 'Спутник',
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    toggle3d: '3D',
    toggle2d: '2D',
    recenter: 'Показать оба региона',
    regionHint: 'Выбранный регион',
    openShort: 'Открыть',
    mapModeAria: 'Режим карты',
  },
};

export function getAppleMapControlLabels(language: SupportedLanguage): AppleMapControlLabels {
  return APPLE_MAP_LABELS[language] ?? APPLE_MAP_LABELS.en;
}
