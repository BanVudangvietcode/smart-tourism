export interface AuthV1Response {
  token: string;
  tokenType: string;
  userId: number;
  email: string | null;
  phone?: string | null;
  displayName: string | null;
  role: string;
}

export interface AuthUser {
  userId: number;
  email: string | null;
  phone?: string | null;
  displayName: string | null;
  role: string;
}

export interface UserProfile {
  id: number;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  provider: string;
  spicy: boolean;
  vegetarian: boolean;
  noSeafood: boolean;
  role: string;
  createdAt: string;
}

export interface AdminUserItem {
  id: number;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  provider: string;
  providerId: string | null;
  role: string;
  locked: boolean;
  listenCount: number;
  checkinCount: number;
  createdAt: string | null;
}

export interface RequestOtpResponse {
  status: 'SENT' | 'WAITING_TELEGRAM';
  message: string;
  telegramBotUrl?: string;
  telegramWebUrl?: string;
}
