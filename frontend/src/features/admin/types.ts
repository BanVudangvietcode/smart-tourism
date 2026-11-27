import type { AdminUserItem } from '@/features/auth';
import type { Category, Dish, PoiSummary, PoiTypeItem } from '@/features/pois';

export type AdminSidebarTab = 'dashboard' | 'pois' | 'menu' | 'tours' | 'users' | 'settings';
export type AdminBottomTab = 'ocr' | 'pois' | 'dishes' | 'cache';
export type AdminMetricType = 'visitors' | 'audio' | 'hotspot' | 'dwell' | 'system';
export type AdminNotificationType = 'success' | 'error' | 'info';

export interface ToastState {
  type: AdminNotificationType;
  message: string;
}

export interface AudioStats {
  totalListens: number;
  avgListenSeconds: number;
  autoTriggeredListens?: number;
  activeAudios?: number;
}

export interface DwellStats {
  totalDwellMinutes: number;
  avgDwellMinutes: number;
  totalDwellEvents?: number;
}

export interface HotspotStat {
  poiId: number;
  poiName: string;
  categoryName?: string;
  listenCount: number;
  checkinCount?: number;
  totalDwellMinutes?: number;
  avgRating?: number;
}

export interface SystemOverview {
  totalPois: number;
  totalTours: number;
  totalDishes: number;
  totalCheckins: number;
  totalReviews: number;
}

export interface DashboardSummary {
  audioStats?: AudioStats;
  dwellStats?: DwellStats;
  topHotspots?: HotspotStat[];
  systemOverview?: SystemOverview;
}

export interface HeatmapPoint {
  latitude: number;
  longitude: number;
  weight?: number;
  dwellSeconds?: number;
  poiId?: number;
}

export interface HeatmapResponse {
  points?: HeatmapPoint[];
  totalEvents?: number;
}

export interface AdminPoiRow extends PoiSummary {
  categoryId?: number;
  district?: string | null;
  ward?: string | null;
  phone?: string | null;
  openingHours?: string | null;
  description?: string | null;
  hasAudio?: boolean;
  audioUrl?: string | null;
}

export interface AdminPoiFormData {
  name: string;
  slug: string;
  description: string;
  address: string;
  district: string;
  ward: string;
  phone: string;
  openingHours: string;
  priceRangeMin: number;
  priceRangeMax: number;
  categoryId: number;
  poiType: string;
  latitude: number;
  longitude: number;
  audioScript: string;
  audioTitle: string;
  pinEmoji: string;
  pinColor: string;
  thumbnailUrl?: string;
}

export interface AdminDishItem extends Omit<Dish, 'allergens'> {
  categoryName: string;
  allergens?: string | string[] | null;
}

export interface DishFormData {
  name: string;
  categoryName: string;
  price: number;
  isSignature: boolean;
  description: string;
  allergens: string;
  imageUrl: string;
}

export interface OcrDishItem {
  id: string;
  name: string;
  categoryName?: string;
  price: number;
  isSignature?: boolean;
  description?: string;
  allergens?: string;
  selected: boolean;
}

export interface OcrScanResponse {
  poiName?: string;
  note?: string;
  detectedDishes?: Omit<OcrDishItem, 'id' | 'selected'>[];
  dishes?: Omit<OcrDishItem, 'id' | 'selected'>[];
}

export interface CategoryMutationInput {
  name: string;
  iconUrl?: string;
  sortOrder?: number;
}

export interface PoiTypeMutationInput {
  code?: string;
  name?: string;
  icon?: string;
  description?: string;
  sortOrder?: number;
}

export interface GenerateMultilingualAudioInput {
  poiId: number;
  title?: string;
  transcript: string;
  voice?: string;
  zone?: string;
  targetLanguages?: string[];
}

export interface AdminActionResponse {
  id?: number;
  message?: string;
  success?: boolean;
}

export type { AdminUserItem, Category, PoiTypeItem };
