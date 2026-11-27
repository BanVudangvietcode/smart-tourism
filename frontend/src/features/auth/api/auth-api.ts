import { apiClient } from '@/lib/api-client';
import { STORAGE_KEYS } from '@/lib/constants';
import type { AuthV1Response, RequestOtpResponse, UserProfile } from '../types';

export const createGuestSession = async (
  deviceId: string,
  os: 'web' | 'ios' | 'android' = 'web'
): Promise<AuthV1Response> => {
  return apiClient.post<AuthV1Response>(
    '/auth/guest-session',
    { deviceId, os },
    {
      includeAuth: false,
      includeLanguage: false,
      fallbackError: 'Không thể khởi tạo phiên khách',
    }
  );
};

export const loginWithGoogle = async (
  idToken: string,
  deviceId?: string
): Promise<AuthV1Response> => {
  return apiClient.post<AuthV1Response>(
    '/auth/oauth2/google',
    { idToken, deviceId },
    {
      includeAuth: false,
      includeLanguage: false,
      fallbackError: 'Lỗi đăng nhập Google',
    }
  );
};

export const loginAsAdmin = async (
  username: string,
  password: string
): Promise<AuthV1Response> => {
  const data = await apiClient.post<AuthV1Response>(
    '/auth/admin-login',
    { username, password },
    {
      includeAuth: false,
      includeLanguage: false,
      fallbackError: 'Tài khoản hoặc mật khẩu Quản trị viên không chính xác',
    }
  );
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.adminTokenFallback, data.token);
  }
  return data;
};

export const requestTelegramOtp = async (phone: string): Promise<RequestOtpResponse> => {
  return apiClient.post<RequestOtpResponse>(
    '/auth/telegram/request-otp',
    { phone },
    {
      includeAuth: false,
      includeLanguage: false,
      fallbackError: 'Lỗi gửi mã OTP Telegram',
    }
  );
};

export const verifyTelegramOtp = async (
  phone: string,
  otp: string
): Promise<AuthV1Response> => {
  return apiClient.post<AuthV1Response>(
    '/auth/telegram/verify-otp',
    { phone, otp },
    {
      includeAuth: false,
      includeLanguage: false,
      fallbackError: 'Mã OTP không chính xác',
    }
  );
};

export const getMyProfile = async (customToken?: string): Promise<UserProfile> => {
  return apiClient.get<UserProfile>('/users/me', {
    customToken,
    includeLanguage: false,
    fallbackError: 'Lỗi lấy hồ sơ cá nhân',
  });
};

export const requestOtp = requestTelegramOtp;
export const verifyOtpAndLogin = verifyTelegramOtp;

export function pingPresence(deviceId: string): void {
  const encoded = encodeURIComponent(deviceId);
  apiClient
    .post<unknown>(`/api/realtime/ping?deviceId=${encoded}`, { deviceId }, {
      useRootRelative: true,
      includeAuth: false,
      includeLanguage: false,
      keepalive: true,
    })
    .catch(() => {});

  apiClient
    .post<unknown>(`/analytics/realtime/ping?deviceId=${encoded}`, { deviceId }, {
      includeAuth: false,
      includeLanguage: false,
      keepalive: true,
    })
    .catch(() => {});
}

export function leavePresence(deviceId: string): void {
  const encoded = encodeURIComponent(deviceId);
  const leaveUrl = `/api/realtime/leave?deviceId=${encoded}`;
  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(leaveUrl, JSON.stringify({ deviceId }));
    } else {
      apiClient
        .post<unknown>(leaveUrl, undefined, {
          useRootRelative: true,
          includeAuth: false,
          includeLanguage: false,
          keepalive: true,
        })
        .catch(() => {});
    }
  } catch {
    // ignore beacon error
  }

  apiClient
    .post<unknown>(`/analytics/realtime/leave?deviceId=${encoded}`, undefined, {
      includeAuth: false,
      includeLanguage: false,
      keepalive: true,
    })
    .catch(() => {});
}
