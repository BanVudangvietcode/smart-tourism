import { apiClient } from '@/lib/api-client';
import type {
  AiAskRequest,
  AiAskResponse,
  AiRecommendDishRequest,
  AiRecommendDishResponse,
} from '../types';

export const askAi = async (data: AiAskRequest): Promise<AiAskResponse> => {
  return apiClient.post<AiAskResponse>('/ai/ask', data, {
    fallbackError: 'Trợ lý AI đang bận, vui lòng thử lại sau',
  });
};

export const recommendDishesByBudget = async (
  data: AiRecommendDishRequest
): Promise<AiRecommendDishResponse> => {
  return apiClient.post<AiRecommendDishResponse>('/ai/recommend-dish', data, {
    fallbackError: 'Không thể tạo gợi ý món ăn',
  });
};
