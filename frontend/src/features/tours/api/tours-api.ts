import { apiClient } from '@/lib/api-client';
import type {
  CreateTourInput,
  CustomPlanResponse,
  CustomTourPlanParams,
  TourDetail,
  TourReviewItem,
  TourReviewListResponse,
  TourSummary,
} from '../types';

export const fetchTours = async (theme?: string, search?: string): Promise<TourSummary[]> => {
  const query = new URLSearchParams();
  if (theme) query.set('theme', theme);
  if (search) query.set('search', search);

  return apiClient.get<TourSummary[]>(`/tours?${query.toString()}`, {
    fallbackError: 'Không thể tải danh sách tour',
  });
};

export const fetchTourDetail = async (tourIdOrSlug: number | string): Promise<TourDetail> => {
  return apiClient.get<TourDetail>(`/tours/${tourIdOrSlug}`, {
    fallbackError: 'Không thể tải chi tiết tuyến tour',
  });
};

export const createTour = async (payload: CreateTourInput): Promise<TourDetail> => {
  return apiClient.post<TourDetail>('/tours', payload, {
    includeLanguage: false,
    fallbackError: 'Không thể tạo tour du lịch',
  });
};

export const deleteTour = async (tourId: number): Promise<void> => {
  return apiClient.delete<void>(`/tours/${tourId}`, {
    includeLanguage: false,
    fallbackError: 'Không thể xóa tour du lịch',
  });
};

export const generateCustomTour = async (
  params: CustomTourPlanParams
): Promise<CustomPlanResponse> => {
  return apiClient.post<CustomPlanResponse>('/tours/custom-plan', params, {
    includeLanguage: false,
    fallbackError: 'Lỗi khi tạo lộ trình tự động',
  });
};

export const fetchTourReviews = async (
  tourId: number | string
): Promise<TourReviewListResponse> => {
  return apiClient.get<TourReviewListResponse>(`/tours/${tourId}/reviews`, {
    fallbackError: 'Không thể tải đánh giá tuyến tour',
  });
};

export const postTourReview = async (
  tourId: number | string,
  data: { rating: number; comment: string; isAnonymous?: boolean }
): Promise<TourReviewItem> => {
  return apiClient.post<TourReviewItem>(`/tours/${tourId}/reviews`, data, {
    fallbackError: 'Lỗi khi gửi đánh giá tuyến tour',
  });
};
