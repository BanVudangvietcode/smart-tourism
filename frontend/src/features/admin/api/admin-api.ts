import { apiClient } from '@/lib/api-client';
import type { AdminUserItem } from '@/features/auth';
import type { Category, PoiTypeItem } from '@/features/pois';
import type {
  AdminActionResponse,
  AdminPoiFormData,
  CategoryMutationInput,
  DashboardSummary,
  DishFormData,
  GenerateMultilingualAudioInput,
  HeatmapResponse,
  OcrScanResponse,
  PoiTypeMutationInput,
} from '../types';

export const createCategory = async (data: CategoryMutationInput): Promise<Category> => {
  return apiClient.post<Category>('/categories', data, {
    includeLanguage: false,
    fallbackError: 'Không thể tạo danh mục mới',
  });
};

export const updateCategory = async (
  id: number,
  data: Partial<CategoryMutationInput>
): Promise<Category> => {
  return apiClient.put<Category>(`/categories/${id}`, data, {
    includeLanguage: false,
    fallbackError: 'Không thể cập nhật danh mục',
  });
};

export const deleteCategory = async (id: number): Promise<void> => {
  return apiClient.delete<void>(`/categories/${id}`, {
    includeLanguage: false,
    fallbackError: 'Không thể xóa danh mục',
  });
};

export const createPoiType = async (
  data: Required<Pick<PoiTypeMutationInput, 'name'>> & PoiTypeMutationInput
): Promise<PoiTypeItem> => {
  return apiClient.post<PoiTypeItem>('/poi-types', data, {
    includeLanguage: false,
    fallbackError: 'Không thể tạo phân loại hệ thống mới',
  });
};

export const updatePoiType = async (
  code: string,
  data: PoiTypeMutationInput
): Promise<PoiTypeItem> => {
  return apiClient.put<PoiTypeItem>(`/poi-types/${code}`, data, {
    includeLanguage: false,
    fallbackError: 'Không thể cập nhật phân loại hệ thống',
  });
};

export const deletePoiType = async (code: string): Promise<void> => {
  return apiClient.delete<void>(`/poi-types/${code}`, {
    includeLanguage: false,
    fallbackError: 'Không thể xóa phân loại hệ thống',
  });
};

export const generateMultilingualAudio = async (
  data: GenerateMultilingualAudioInput
): Promise<AdminActionResponse> => {
  return apiClient.post<AdminActionResponse>('/audio/generate-multilingual', data, {
    fallbackError: 'Lỗi sinh audio đa ngôn ngữ',
  });
};

export const adminCreatePoi = async (formData: FormData): Promise<AdminActionResponse> => {
  return apiClient.post<AdminActionResponse>('/admin/pois', formData, {
    includeLanguage: false,
    fallbackError: 'Không thể tạo địa điểm mới',
  });
};

export const adminUpdatePoi = async (
  id: number,
  data: Omit<AdminPoiFormData, 'categoryId' | 'phone'> & {
    categoryId: number | null;
    phone: string | null;
  }
): Promise<AdminActionResponse> => {
  return apiClient.put<AdminActionResponse>(`/admin/pois/${id}`, data, {
    includeLanguage: false,
    fallbackError: 'Không thể cập nhật địa điểm',
  });
};

export const adminUploadPoiImages = async (poiId: number, files: File[]): Promise<string[]> => {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));
  return apiClient.post<string[]>(`/admin/pois/${poiId}/images`, formData, {
    includeLanguage: false,
    fallbackError: 'Không thể tải lên hình ảnh cho địa điểm',
  });
};

export const adminDeletePoi = async (id: number): Promise<AdminActionResponse> => {
  return apiClient.delete<AdminActionResponse>(`/admin/pois/${id}`, {
    includeLanguage: false,
    fallbackError: 'Không thể xóa địa điểm',
  });
};

export const adminUploadPoiAudio = async (
  id: number,
  formData: FormData
): Promise<AdminActionResponse> => {
  return apiClient.post<AdminActionResponse>(`/admin/pois/${id}/audio`, formData, {
    includeLanguage: false,
    fallbackError: 'Không thể tải lên file thuyết minh',
  });
};

export const adminScanMenuOcr = async (poiId: number, file: File): Promise<OcrScanResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post<OcrScanResponse>(`/admin/pois/${poiId}/menu/scan-ocr`, formData, {
    includeLanguage: false,
    fallbackError: 'AI OCR không thể nhận diện thực đơn',
  });
};

export const adminCreateDish = async (
  poiId: number,
  data: DishFormData
): Promise<AdminActionResponse> => {
  return apiClient.post<AdminActionResponse>(`/admin/pois/${poiId}/dishes`, data, {
    includeLanguage: false,
    fallbackError: 'Không thể tạo món ăn mới',
  });
};

export const adminUpdateDish = async (
  dishId: number,
  data: Partial<DishFormData>
): Promise<AdminActionResponse> => {
  return apiClient.put<AdminActionResponse>(`/admin/dishes/${dishId}`, data, {
    includeLanguage: false,
    fallbackError: 'Không thể cập nhật món ăn',
  });
};

export const adminDeleteDish = async (dishId: number): Promise<AdminActionResponse> => {
  return apiClient.delete<AdminActionResponse>(`/admin/dishes/${dishId}`, {
    includeLanguage: false,
    fallbackError: 'Không thể xóa món ăn',
  });
};

export const adminBatchImportMenu = async (
  poiId: number,
  file: File
): Promise<AdminActionResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post<AdminActionResponse>(`/admin/pois/${poiId}/menu/batch-import`, formData, {
    includeLanguage: false,
    fallbackError: 'Lỗi nhập hàng loạt thực đơn',
  });
};

export const adminEvictCache = async (pattern = 'poi:*'): Promise<AdminActionResponse> => {
  return apiClient.post<AdminActionResponse>(
    '/admin/cache/evict',
    { pattern },
    {
      includeLanguage: false,
      fallbackError: 'Không thể xóa cache',
    }
  );
};

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  return apiClient.get<DashboardSummary>('/analytics/dashboard-summary', {
    includeLanguage: false,
    fallbackError: 'Không thể tải báo cáo Dashboard',
  });
};

export const getHeatmap = async (
  minDwellSeconds = 30,
  limit = 500
): Promise<HeatmapResponse> => {
  return apiClient.get<HeatmapResponse>(
    `/analytics/heatmap?minDwellSeconds=${minDwellSeconds}&limit=${limit}`,
    {
      includeLanguage: false,
      fallbackError: 'Không thể tải bản đồ nhiệt',
    }
  );
};

export const adminGetUsers = async (): Promise<AdminUserItem[]> => {
  return apiClient.get<AdminUserItem[]>('/admin/users', {
    includeLanguage: false,
    fallbackError: 'Không thể tải danh sách người dùng',
  });
};

export const adminUpdateUserRole = async (
  userId: number,
  role: string
): Promise<AdminActionResponse> => {
  return apiClient.put<AdminActionResponse>(
    `/admin/users/${userId}/role`,
    { role },
    {
      includeLanguage: false,
      fallbackError: 'Không thể cập nhật vai trò người dùng',
    }
  );
};

export const adminUpdateUserLockStatus = async (
  userId: number,
  locked: boolean
): Promise<AdminActionResponse> => {
  return apiClient.put<AdminActionResponse>(
    `/admin/users/${userId}/lock`,
    { locked },
    {
      includeLanguage: false,
      fallbackError: 'Không thể thay đổi trạng thái khóa người dùng',
    }
  );
};

export const adminDeleteUser = async (userId: number): Promise<AdminActionResponse> => {
  return apiClient.delete<AdminActionResponse>(`/admin/users/${userId}`, {
    includeLanguage: false,
    fallbackError: 'Không thể xóa người dùng',
  });
};
