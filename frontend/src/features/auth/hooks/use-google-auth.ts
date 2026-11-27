'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { env } from '@/config/env';
import { getErrorMessage } from '@/lib/utils';
import { loginWithGoogle } from '../api/auth-api';
import { useAuth } from './auth-context';

interface UseGoogleAuthOptions {
  enabled: boolean;
  buttonWidth?: number;
  delayMs?: number;
  onSuccess?: () => void;
}

export function useGoogleAuth({
  enabled,
  buttonWidth = 320,
  delayMs = 200,
  onSuccess,
}: UseGoogleAuthOptions) {
  const { login, deviceId } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const handleGoogleResponse = useCallback(
    async (response: { credential: string }) => {
      setLoading(true);
      setError('');
      try {
        const authRes = await loginWithGoogle(response.credential, deviceId);
        login(authRes);
        onSuccess?.();
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Đăng nhập Google thất bại'));
      } finally {
        setLoading(false);
      }
    },
    [deviceId, login, onSuccess]
  );

  useEffect(() => {
    if (!enabled || !env.googleClientId) return;

    const initGoogle = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: env.googleClientId,
          callback: handleGoogleResponse,
        });
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          width: buttonWidth,
        });
      }
    };

    const timer = setTimeout(initGoogle, delayMs);
    return () => clearTimeout(timer);
  }, [enabled, buttonWidth, delayMs, handleGoogleResponse]);

  const promptGoogleOneTap = useCallback(() => {
    if (!env.googleClientId) {
      setError('Google Client ID chưa được cấu hình.');
      return;
    }
    if (window.google?.accounts?.id) {
      window.google.accounts.id.initialize({
        client_id: env.googleClientId,
        callback: handleGoogleResponse,
      });
      window.google.accounts.id.prompt();
    }
  }, [handleGoogleResponse]);

  return {
    googleBtnRef,
    loading,
    error,
    setError,
    hasGoogleClientId: Boolean(env.googleClientId),
    promptGoogleOneTap,
  };
}
