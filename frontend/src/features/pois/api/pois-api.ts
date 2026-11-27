import { getApiV1BaseUrl } from '@/config/env';
import { apiClient, getStoredLanguage, getStoredToken } from '@/lib/api-client';
import type {
  AudioMetadata,
  Category,
  CheckinResult,
  HealthStatus,
  PoiDetail,
  PoiMenuResponse,
  PoiSummary,
  PoiTypeItem,
  ReviewItem,
  ReviewPageResponse,
  SearchPoiParams,
  UserFavoritePoiResponse,
} from '../types';

export const checkHealth = async (): Promise<HealthStatus> => {
  try {
    return await apiClient.get<HealthStatus>('/health', {
      cache: 'no-store',
      includeAuth: false,
      includeLanguage: false,
      fallbackError: 'Health check failed',
    });
  } catch {
    return {
      status: 'DOWN',
      database: 'DISCONNECTED',
      timestamp: new Date().toISOString(),
    };
  }
};

export const fetchCategories = async (): Promise<Category[]> => {
  return apiClient.get<Category[]>('/categories', {
    fallbackError: 'Không thể tải danh mục',
  });
};

export const fetchPoiTypes = async (): Promise<PoiTypeItem[]> => {
  return apiClient.get<PoiTypeItem[]>('/poi-types', {
    fallbackError: 'Không thể tải danh sách phân loại hệ thống',
  });
};

export const fetchPois = async (params: SearchPoiParams = {}): Promise<PoiSummary[]> => {
  const query = new URLSearchParams();
  if (params.q) query.set('q', params.q);
  if (params.categoryId) query.set('category_id', params.categoryId.toString());
  if (params.districtWard) query.set('district_ward', params.districtWard);
  if (params.sortBy) query.set('sort_by', params.sortBy);
  if (params.lat !== undefined) query.set('lat', params.lat.toString());
  if (params.lng !== undefined) query.set('lng', params.lng.toString());

  return apiClient.get<PoiSummary[]>(`/pois/search?${query.toString()}`, {
    fallbackError: 'Không thể tìm kiếm địa điểm',
  });
};

export const fetchPoiDetail = async (id: number | string): Promise<PoiDetail> => {
  return apiClient.get<PoiDetail>(`/pois/${id}`, {
    fallbackError: `Không tìm thấy chi tiết địa điểm ID ${id}`,
  });
};

export const fetchNearbyPois = async (
  lat: number,
  lng: number,
  radiusInMeters = 1000
): Promise<PoiSummary[]> => {
  return apiClient.get<PoiSummary[]>(
    `/pois/nearby?lat=${lat}&lng=${lng}&radiusInMeters=${radiusInMeters}`,
    { fallbackError: 'Không thể tải địa điểm lân cận' }
  );
};

export const fetchPoiMenu = async (poiId: number | string): Promise<PoiMenuResponse> => {
  return apiClient.get<PoiMenuResponse>(`/pois/${poiId}/menu`, {
    fallbackError: 'Không thể tải thực đơn món ăn',
  });
};

export const fetchPoiReviews = async (
  poiId: number | string,
  page = 0,
  size = 10
): Promise<ReviewPageResponse> => {
  return apiClient.get<ReviewPageResponse>(`/pois/${poiId}/reviews?page=${page}&size=${size}`, {
    fallbackError: 'Không thể tải đánh giá',
  });
};

export const postReview = async (
  poiId: number | string,
  data: { rating: number; comment: string; images?: string[]; isAnonymous?: boolean }
): Promise<ReviewItem> => {
  return apiClient.post<ReviewItem>(`/pois/${poiId}/reviews`, data, {
    fallbackError: 'Lỗi khi gửi đánh giá',
  });
};

export const checkinPoi = async (
  poiId: number | string,
  userLat: number,
  userLng: number
): Promise<CheckinResult> => {
  return apiClient.post<CheckinResult>(
    `/pois/${poiId}/checkin`,
    { userLat, userLng },
    { includeLanguage: false, fallbackError: 'Lỗi khi check-in địa điểm' }
  );
};

export const toggleFavorite = async (
  poiId: number | string,
  isFavorite: boolean
): Promise<{ poiId: number; isFavorite: boolean; message: string }> => {
  const path = `/pois/${poiId}/favorite`;
  if (isFavorite) {
    return apiClient.post(path, undefined, {
      includeLanguage: false,
      fallbackError: 'Lỗi khi cập nhật danh sách yêu thích',
    });
  }
  return apiClient.delete(path, {
    includeLanguage: false,
    fallbackError: 'Lỗi khi cập nhật danh sách yêu thích',
  });
};

export const fetchMyFavorites = async (): Promise<UserFavoritePoiResponse[]> => {
  return apiClient.get<UserFavoritePoiResponse[]>('/users/me/favorites', {
    includeLanguage: false,
    fallbackError: 'Không thể tải danh sách quán yêu thích',
  });
};

export const checkFavoriteStatus = async (poiId: number | string): Promise<boolean> => {
  if (!getStoredToken()) return false;
  try {
    const data = await apiClient.get<{ isFavorite?: boolean }>(`/pois/${poiId}/favorite/status`, {
      includeLanguage: false,
    });
    return Boolean(data?.isFavorite);
  } catch {
    return false;
  }
};

export const getAudioStreamUrl = (poiId: number | string, lang?: string): string => {
  const currentLang = lang || getStoredLanguage();
  return `${getApiV1BaseUrl()}/audio/stream/${poiId}?lang=${currentLang}`;
};

export const getAudioMetadata = async (
  poiId: number | string,
  lang?: string
): Promise<AudioMetadata | null> => {
  const currentLang = lang || getStoredLanguage();
  try {
    return await apiClient.get<AudioMetadata>(`/audio/metadata/${poiId}?lang=${currentLang}`);
  } catch {
    return null;
  }
};

export const trackAudioListen = async (data: {
  deviceId: string;
  poiId: number;
  durationSeconds: number;
  completed: boolean;
  triggerType: 'AUTO' | 'MANUAL';
}): Promise<void> => {
  try {
    await apiClient.post<void>('/analytics/listen', data, {
      includeAuth: false,
      includeLanguage: false,
    });
  } catch {
    // silent analytics failure
  }
};
