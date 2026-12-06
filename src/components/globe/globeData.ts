import type { GlobeArc, GlobeCity } from './globeEngine';

// Capitals marked `scan` are the ones the globe cycles through and the hero buttons control,
// in this order. The rest are smaller context dots that anchor the corridor arcs.
export const GLOBE_CITIES: GlobeCity[] = [
  { id: 'astana', name: 'Astana', country: 'Kazakhstan', lat: 51.17, lon: 71.43, scan: true },
  { id: 'tashkent', name: 'Tashkent', country: 'Uzbekistan', lat: 41.3, lon: 69.24, scan: true },
  { id: 'bishkek', name: 'Bishkek', country: 'Kyrgyzstan', lat: 42.87, lon: 74.59, scan: true },
  { id: 'dushanbe', name: 'Dushanbe', country: 'Tajikistan', lat: 38.56, lon: 68.77, scan: true },
  { id: 'ashgabat', name: 'Ashgabat', country: 'Turkmenistan', lat: 37.96, lon: 58.33, scan: true },
  { id: 'baku', name: 'Baku', country: 'Azerbaijan', lat: 40.41, lon: 49.87, scan: true },
  { id: 'tbilisi', name: 'Tbilisi', country: 'Georgia', lat: 41.72, lon: 44.79, scan: true },
  { id: 'yerevan', name: 'Yerevan', country: 'Armenia', lat: 40.18, lon: 44.51, scan: true },
  { id: 'ulaanbaatar', name: 'Ulaanbaatar', country: 'Mongolia', lat: 47.89, lon: 106.91, scan: true },
  { id: 'almaty', name: 'Almaty', country: 'Kazakhstan', lat: 43.24, lon: 76.89 },
  { id: 'moscow', name: 'Moscow', country: 'Russia', lat: 55.76, lon: 37.62 },
  { id: 'beijing', name: 'Beijing', country: 'China', lat: 39.9, lon: 116.41 },
  { id: 'istanbul', name: 'Istanbul', country: 'Türkiye', lat: 41.01, lon: 28.98 },
  { id: 'tehran', name: 'Tehran', country: 'Iran', lat: 35.69, lon: 51.39 },
  { id: 'urumqi', name: 'Ürümqi', country: 'China', lat: 43.83, lon: 87.62 },
  { id: 'aktau', name: 'Aktau', country: 'Kazakhstan', lat: 43.65, lon: 51.17 },
];

// Trade and transport links drawn as faint arcs (the Middle Corridor and its feeders).
export const GLOBE_ARCS: GlobeArc[] = [
  ['beijing', 'urumqi'],
  ['urumqi', 'almaty'],
  ['almaty', 'aktau'],
  ['aktau', 'baku'],
  ['baku', 'tbilisi'],
  ['tbilisi', 'istanbul'],
  ['astana', 'almaty'],
  ['tashkent', 'almaty'],
  ['ashgabat', 'baku'],
  ['ulaanbaatar', 'beijing'],
  ['astana', 'moscow'],
];

export const SCAN_CITIES = GLOBE_CITIES.filter((c) => c.scan);

/** 41.3 -> "41.30° N" */
export function formatCoord(value: number, axis: 'lat' | 'lon'): string {
  const hemi = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${Math.abs(value).toFixed(2)}° ${hemi}`;
}
