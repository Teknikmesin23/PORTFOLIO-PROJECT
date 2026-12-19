import locationBoundaries from './locationBoundaries.json';
import type { SupportedLanguage } from './translations';

export type LocationRegionId = 'cilacap' | 'yogyakarta';

export interface LocationLandmarkSpec {
  id: LocationRegionId;
  name: string;
  regionLabel: Record<SupportedLanguage, string>;
  history: Record<SupportedLanguage, string>;
  /** Exact GeoJSON coordinate order: [longitude, latitude] */
  coordinates: [number, number];
  photoUrl: string;
  mapsUrl: string;
  references: readonly string[];
}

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
  landmark: LocationLandmarkSpec;
}

export const LOCATION_BOUNDARY_SOURCE = locationBoundaries.source;

const CILACAP_LANDMARK: LocationLandmarkSpec = {
  id: 'cilacap',
  name: 'Titik Nol Cilacap',
  regionLabel: {
    id: 'Kota Lama Cilacap, Jawa Tengah',
    en: 'Old Town Cilacap, Central Java',
    'zh-CN': '中爪哇省芝拉扎老城',
    ja: '中部ジャワ州チラチャップ旧市街',
    ko: '중부 자바 칠라찹 구시가지',
    ru: 'Старый город Чилачап, Центральная Ява',
  },
  history: {
    id: 'Tugu Titik Nol diresmikan pada 31 Desember 2025 sebagai bagian dari penataan Kota Lama Cilacap. Bentuknya menyerupai gerbang untuk mengenang peran kawasan ini sebagai pintu masuk perdagangan dari arah dermaga.',
    en: 'The Zero Point Monument was inaugurated on December 31, 2025 as part of the Old Town Cilacap revitalization. Its gate-like form honors the district’s heritage as a historic trade gateway from the harbor.',
    'zh-CN': '零公里纪念碑于2025年12月31日落成，是芝拉扎老城改造工程的一部分。其拱门造型旨在纪念该地区曾作为港区贸易门户的历史角色。',
    ja: 'ゼロポイント記念碑はチラチャップ旧市街の整備事業の一環として2025年12月31日に除幕されました。門を模した造形は、港からの交易の玄関口だった歴史を称えています。',
    ko: '칠라찹 0킬로미터 기념비는 구시가지 정비 사업의 일환으로 2025년 12월 31일 준공되었습니다. 문 모양의 구조는 항구에서 들어오는 교역의 관문이었던 역사적 의미를 기립니다.',
    ru: 'Монумент нулевой отметки был открыт 31 декабря 2025 года в рамках обновления Старого города Чилачап. Его форма ворот напоминает о роли района как торговых ворот со стороны пристани.',
  },
  // GeoJSON order: [longitude, latitude]
  coordinates: [109.00941689899318, -7.740902773101695],
  photoUrl:
    'https://res.cloudinary.com/df0razmlr/image/upload/v1797681505/exec-0ef6fd02-ff82-4d09-8860-b6f2a5e0b1e8_snpsi6.png',
  mapsUrl: 'https://maps.app.goo.gl/biJfEmqCoL2NFZCC7',
  references: [
    'https://radarbanyumas.disway.id/cilacap/read/148665/tugu-titik-nol-kota-lama-cilacap-diresmikan-jadi-simbol-sejarah-dan-masa-depan-cilacap',
    'https://banyumas.suaramerdeka.com/banyumas/0916599844/menilik-sejarah-kota-lama-cilacap-titik-0-kilometer-jadi-pintu-gerbang',
  ],
};

const YOGYAKARTA_LANDMARK: LocationLandmarkSpec = {
  id: 'yogyakarta',
  name: 'Tugu Yogyakarta',
  regionLabel: {
    id: 'Daerah Istimewa Yogyakarta',
    en: 'Special Region of Yogyakarta',
    'zh-CN': '日惹特区',
    ja: 'ジョグジャカルタ特別州',
    ko: '욕야카르타 특별주',
    ru: 'Особый регион Джокьякарта',
  },
  history: {
    id: 'Tugu Pal Putih diresmikan pada 3 Oktober 1889 pada masa Sultan Hamengku Buwono VII, menggantikan Tugu Golong Gilig yang roboh akibat gempa 1867. Tugu ini menjadi salah satu penanda Sumbu Filosofis Yogyakarta.',
    en: 'Tugu Pal Putih was inaugurated on October 3, 1889 during the reign of Sultan Hamengku Buwono VII, replacing the Tugu Golong Gilig toppled by the 1867 earthquake. It stands as a key landmark along Yogyakarta’s Philosophical Axis.',
    'zh-CN': '白塔纪念碑（Tugu Pal Putih）于1889年10月3日苏丹哈孟库布沃诺七世时期落成，取代了在1867年地震中倒塌的旧碑。它是日惹哲学中轴线上的重要地标。',
    ja: 'トゥグ・パル・プティは1867年の地震で倒壊した旧塔に代わり、スルタン・ハメンクブウォノ7世時代の1889年10月3日に落成しました。ジョグジャカルタの哲学軸を象徴する重要なランドマークです。',
    ko: '투구 팔 푸티는 1867년 지진으로 무너진 옛 탑을 대체하여 술탄 하멩쿠부워노 7세 재위기인 1889년 10월 3일 완공되었습니다. 욕야카르타의 철학적 축을 상징하는 핵심 랜드마크입니다.',
    ru: 'Монумент Тугу Пал Путих был открыт 3 октября 1889 года при султане Хаменгкубувоно VII вместо прежней башни, разрушенной землетрясением 1867 года. Он служит одним из ключевых ориентиров Философской оси Джокьякарты.',
  },
  // GeoJSON order: [longitude, latitude]
  coordinates: [110.36708225347915, -7.782747312087866],
  photoUrl:
    'https://res.cloudinary.com/df0razmlr/image/upload/v1797681508/exec-08e2fede-3ff9-4acc-b9b3-4d35f0b12dbd_vhhicr.png',
  mapsUrl: 'https://maps.app.goo.gl/uruBH2PaYnoFYKgN6',
  references: ['https://dinpertaru.jogjakota.go.id/detail/index/11762'],
};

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
    mapsUrl: CILACAP_LANDMARK.mapsUrl,
    landmark: CILACAP_LANDMARK,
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
    mapsUrl: YOGYAKARTA_LANDMARK.mapsUrl,
    landmark: YOGYAKARTA_LANDMARK,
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

export function computeClampedCardPosition(params: {
  anchorX: number;
  anchorY: number;
  containerWidth: number;
  containerHeight: number;
  cardWidth: number;
  cardHeight: number;
}): { left: number; top: number } {
  const { anchorX, anchorY, containerWidth, containerHeight, cardWidth, cardHeight } = params;
  const edgePad = 12;
  const topControlReserve = 56;
  const rightControlReserve = 52;
  const bottomAttribReserve = 36;

  // Prefer placing card to the right of marker, flip left if tight
  let left = anchorX + 20;
  if (left + cardWidth > containerWidth - rightControlReserve) {
    left = anchorX - cardWidth - 20;
  }
  left = Math.max(
    edgePad,
    Math.min(left, Math.max(edgePad, containerWidth - cardWidth - edgePad))
  );

  let top = anchorY - cardHeight / 2;
  top = Math.max(
    topControlReserve,
    Math.min(top, Math.max(topControlReserve, containerHeight - cardHeight - bottomAttribReserve))
  );

  return { left: Math.round(left), top: Math.round(top) };
}
