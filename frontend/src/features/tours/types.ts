import type { PoiSummary } from '@/features/pois';

export interface TourSummary {
  id: number;
  name: string;
  slug: string;
  description: string;
  theme: string;
  estimatedDurationMinutes: number;
  estimatedCost: number;
  totalDistanceMeters: number;
  thumbnailUrl: string | null;
  stopCount: number;
  isPublic: boolean;
  creatorId: number | null;
  creatorRole: string;
  creatorName: string;
  createdAt: string;
}

export interface TourStop {
  id?: number;
  stopId?: number;
  stopOrder: number;
  estimatedDurationMinutes?: number;
  suggestedDurationMinutes?: number;
  recommendedDishOrActivity?: string;
  note?: string | null;
  notes?: string | null;
  poi?: PoiSummary;
  poiId?: number;
  poiName?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  thumbnailUrl?: string | null;
}

export interface TourDetail {
  id: number;
  name: string;
  slug: string;
  description: string;
  theme: string;
  estimatedDurationMinutes: number;
  estimatedCost: number;
  totalDistanceMeters: number;
  thumbnailUrl: string | null;
  isPublic: boolean;
  creatorName?: string;
  stops: TourStop[];
}

export interface TourReviewItem {
  id: number;
  tourId: number;
  userId: number;
  userDisplayName: string;
  userAvatarUrl?: string | null;
  rating: number;
  comment: string;
  isAnonymous: boolean;
  createdAt: string;
}

export interface TourReviewListResponse {
  items: TourReviewItem[];
  totalCount: number;
  avgRating: number;
}

export interface CreateTourStopInput {
  poiId: number;
  stopOrder: number;
  estimatedDurationMinutes?: number;
  recommendedDishOrActivity?: string;
  note?: string;
}

export interface CreateTourInput {
  name: string;
  description?: string;
  theme?: string;
  estimatedDurationMinutes?: number;
  estimatedCost?: number;
  totalDistanceMeters?: number;
  thumbnailUrl?: string;
  isPublic?: boolean;
  creatorName?: string;
  stops: CreateTourStopInput[];
}

export interface CustomPlanStop {
  stopOrder: number;
  poi?: PoiSummary;
  poiId?: number;
  poiName?: string;
  address?: string;
  estimatedDurationMinutes?: number;
  suggestedDurationMinutes?: number;
  travelMinutesFromPrevious?: number;
  distanceMetersFromPrevious?: number;
  recommendedDishOrActivity?: string;
  note?: string;
  notes?: string;
}

export interface CustomPlanResponse {
  availableMinutes?: number;
  totalDurationMinutes: number;
  remainingMinutes?: number;
  estimatedCost?: number;
  totalEstimatedCost?: number;
  totalDistanceMeters: number;
  stopCount?: number;
  stops: CustomPlanStop[];
  savedTourId?: number | null;
  tourId?: number | null;
  tourName?: string;
  theme?: string;
  message?: string;
}

export interface CustomTourPlanParams {
  availableMinutes: number;
  startLat: number;
  startLng: number;
  selectedCategories?: number[];
  poiTypes?: string[];
  maxBudget?: number;
  saveAsTour?: boolean;
  tourName?: string;
  isPublic?: boolean;
}
