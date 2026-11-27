'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS } from '@/lib/constants';
import { createGuestSession, pingPresence, leavePresence } from '../api/auth-api';
import type { AuthUser, AuthV1Response } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isGuest: boolean;
  isAuthenticated: boolean;
  deviceId: string;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  login: (response: AuthV1Response) => void;
  logout: () => void;
  refreshGuestSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  isGuest: true,
  isAuthenticated: false,
  deviceId: '',
  isLoginModalOpen: false,
  openLoginModal: () => {},
  closeLoginModal: () => {},
  login: () => {},
  logout: () => {},
  refreshGuestSession: async () => {},
});

function getOrCreateDeviceId(): string {
  let id = localStorage.getItem(STORAGE_KEYS.deviceId);
  if (!id) {
    id = 'web-' + Math.random().toString(36).substring(2, 10) + '-' + Date.now().toString(36);
    localStorage.setItem(STORAGE_KEYS.deviceId, id);
  }
  return id;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deviceId, setDeviceId] = useState('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const openLoginModal = useCallback(() => setIsLoginModalOpen(true), []);
  const closeLoginModal = useCallback(() => setIsLoginModalOpen(false), []);

  const login = useCallback((response: AuthV1Response) => {
    const authUser: AuthUser = {
      userId: response.userId,
      email: response.email,
      phone: response.phone,
      displayName: response.displayName,
      role: response.role,
    };
    setToken(response.token);
    setUser(authUser);
    localStorage.setItem(STORAGE_KEYS.token, response.token);
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(authUser));
  }, []);

  const refreshGuestSession = useCallback(async () => {
    try {
      const devId = getOrCreateDeviceId();
      setDeviceId(devId);
      const res = await createGuestSession(devId, 'web');
      login(res);
    } catch (err) {
      console.warn('Không thể tự động tạo Guest Session:', err);
    }
  }, [login]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const devId = getOrCreateDeviceId();
        setDeviceId(devId);

        const savedToken = localStorage.getItem(STORAGE_KEYS.token);
        const savedUser = localStorage.getItem(STORAGE_KEYS.user);

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser) as AuthUser);
        } else {
          await refreshGuestSession();
        }
      } catch (e) {
        console.error('Lỗi khởi tạo Auth:', e);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [refreshGuestSession]);

  useEffect(() => {
    const currentDevId =
      deviceId ||
      (typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.deviceId) : '') ||
      'web-' + Math.random().toString(36).substring(2, 9);

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.deviceId, currentDevId);
    }

    const ping = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      pingPresence(currentDevId);
    };

    const leave = () => {
      leavePresence(currentDevId);
    };

    ping();
    const interval = setInterval(ping, 5000);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        leave();
      } else if (document.visibilityState === 'visible') {
        ping();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', leave);
    window.addEventListener('beforeunload', leave);

    return () => {
      clearInterval(interval);
      leave();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('beforeunload', leave);
    };
  }, [deviceId]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
    refreshGuestSession();
  }, [refreshGuestSession]);

  const isGuest = !user || user.role === 'GUEST';
  const isAuthenticated = !!user && user.role !== 'GUEST';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isGuest,
        isAuthenticated,
        deviceId,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal,
        login,
        logout,
        refreshGuestSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
