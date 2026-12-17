import locationBoundaries from './locationBoundaries.json';

export type LocationRegionId = 'cilacap' | 'yogyakarta';

export interface LocationRegionSpec {
  id: LocationRegionId;
  pinLabel: 'Cilacap' | 'D.I. Yogyakarta';
  adminName: string;
  labelPoint: [number, number];
  bbox: [[number, number], [number, number]];
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  mapsUrl: string;
}

export const LOCATION_BOUNDARY_SOURCE = locationBoundaries.source;

export const LOCATION_REGIONS: readonly LocationRegionSpec[] = [
  {
    id: 'cilacap',
    pinLabel: 'Cilacap',
    adminName: locationBoundaries.regions.cilacap.name,
    labelPoint: locationBoundaries.regions.cilacap.labelPoint as [number, number],
    bbox: locationBoundaries.regions.cilacap.bbox as [[number, number], [number, number]],
    geometry: locationBoundaries.regions.cilacap.geometry as {
      type: 'Polygon';
      coordinates: number[][][];
    },
    mapsUrl: 'https://maps.app.goo.gl/Zj8vAzMcWgjwiVZD8',
  },
  {
    id: 'yogyakarta',
    pinLabel: 'D.I. Yogyakarta',
    adminName: locationBoundaries.regions.yogyakarta.name,
    labelPoint: locationBoundaries.regions.yogyakarta.labelPoint as [number, number],
    bbox: locationBoundaries.regions.yogyakarta.bbox as [[number, number], [number, number]],
    geometry: locationBoundaries.regions.yogyakarta.geometry as {
      type: 'Polygon';
      coordinates: number[][][];
    },
    mapsUrl: 'https://www.google.com/maps/place/Special+Region+of+Yogyakarta,+Indonesia',
  },
] as const;

export const DEFAULT_SELECTED_REGION_ID: LocationRegionId = 'cilacap';

export const DUAL_REGION_VIEWPORT = {
  center: [109.6973, -7.6715] as [number, number],
  desktopZoom: 7.45,
  mobileZoom: 5.75,
  bounds: locationBoundaries.combinedBounds as [[number, number], [number, number]],
};

export function getLocationRegionById(id: LocationRegionId): LocationRegionSpec {
  return LOCATION_REGIONS.find((region) => region.id === id) ?? LOCATION_REGIONS[0];
}

export function buildRegionsFeatureCollection() {
  return {
    type: 'FeatureCollection' as const,
    features: LOCATION_REGIONS.map((region) => ({
      type: 'Feature' as const,
      id: region.id,
      properties: {
        id: region.id,
        label: region.pinLabel,
        adminName: region.adminName,
      },
      geometry: region.geometry,
    })),
  };
}
