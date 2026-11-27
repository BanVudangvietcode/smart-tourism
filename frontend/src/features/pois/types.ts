export interface HealthStatus {
  status: string;
  database?: string;
  timestamp: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  iconUrl?: string | null;
  sortOrder: number;
}

export interface PoiTypeItem {
  code: string;
  name: string;
  icon?: string | null;
  description?: string | null;
  sortOrder: number;
  createdAt?: string;
}

export interface PoiSummary {
  id: number;
  name: string;
  slug: string;
  address: string;
  thumbnailUrl: string | null;
  avgRating: number;
  reviewCount: number;
  priceRangeMin: number | null;
  priceRangeMax: number | null;
  categoryName: string;
  poiType: 'FOOD' | 'HISTORICAL' | 'RELIGIOUS' | 'LANDMARK' | 'CULTURE' | string;
  longitude: number;
  latitude: number;
  distanceMeters: number | null;
}

export interface UserFavoritePoiResponse {
  poiId: number;
  name: string;
  slug: string;
  poiType?: string;
  categoryName?: string;
  address?: string;
  thumbnailUrl?: string | null;
  avgRating?: number;
  reviewCount?: number;
  latitude: number;
  longitude: number;
  favoritedAt?: string;
}

export interface PoiDetail {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  address: string;
  district: string | null;
  ward: string | null;
  phone: string | null;
  openingHours: string | null;
  priceRangeMin: number | null;
  priceRangeMax: number | null;
  avgRating: number;
  reviewCount: number;
  popularity: number;
  audioUrl: string | null;
  thumbnailUrl: string | null;
  categoryName: string;
  poiType: string;
  longitude: number;
  latitude: number;
  images: string[];
}

export interface Dish {
  id: number;
  poiId: number;
  menuCategoryId: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  unit: string | null;
  isSignature: boolean;
  thumbnailUrl: string | null;
  allergens: string[];
  hasPeanuts: boolean;
  hasSeafood: boolean;
  hasGluten: boolean;
}

export interface MenuCategory {
  categoryId: number;
  categoryName: string;
  sortOrder: number;
  dishes: Dish[];
}

export interface PoiMenuResponse {
  poiId: number;
  poiName: string;
  totalDishes: number;
  categories: MenuCategory[];
}

export interface ReviewItem {
  id: number;
  poiId: number;
  userId: number;
  userDisplayName: string | null;
  userAvatarUrl: string | null;
  rating: number;
  comment: string;
  images: string[];
  createdAt: string;
}

export interface ReviewPageResponse {
  items: ReviewItem[];
  totalCount: number;
  page: number;
  size: number;
  totalPages: number;
  avgRating: number;
  reviewCount: number;
}

export interface Badge {
  badgeCode: string;
  badgeName: string;
  description: string;
  iconUrl: string;
  unlockedAt: string;
}

export interface CheckinResult {
  success: boolean;
  poiId: number;
  poiName: string;
  distanceMeters: number;
  verified: boolean;
  message: string;
  checkinTime: string;
  newlyUnlockedBadges?: Badge[];
}

export interface AudioMetadata {
  id?: number;
  poiId?: number;
  title?: string;
  fileName?: string;
  durationSeconds?: number;
  voice?: string;
  language?: string;
  transcript?: string;
  [key: string]: unknown;
}

export interface SearchPoiParams {
  q?: string;
  categoryId?: number;
  districtWard?: string;
  sortBy?: 'popularity' | 'rating' | 'distance' | 'price_asc' | 'price_desc';
  lat?: number;
  lng?: number;
}
