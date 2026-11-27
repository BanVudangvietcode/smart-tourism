import type { PoiSummary } from '@/features/pois';

export interface MapPOI {
  id: string | number;
  name: string;
  desc: string;
  category: string;
  lat: number;
  lng: number;
  color: string;
  emoji: string;
  thumbnailUrl?: string | null;
  rating?: number;
  poiType?: string;
  rawPoi?: PoiSummary;
}

export interface NavStep {
  instruction: string;
  distance: string;
  distanceMeters: number;
  duration: string;
  maneuver: string;
  location: [number, number];
}

export interface RouteInfo {
  distance: string;
  duration: string;
  distanceM: number;
  durationS: number;
  eta: string;
}

export interface PoiMarkerInfo {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  categoryName?: string;
}
