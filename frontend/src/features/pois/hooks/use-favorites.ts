'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth';
import { fetchMyFavorites, toggleFavorite } from '../api/pois-api';
import type { UserFavoritePoiResponse } from '../types';

export function useFavorites(isOpen: boolean, removedMessage: string) {
  const { isAuthenticated, openLoginModal } = useAuth();
  const [loadedState, setLoadedState] = useState<{
    key: string;
    items: UserFavoritePoiResponse[];
  } | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [loadSeq, setLoadSeq] = useState(0);

  const requestKey = isOpen && isAuthenticated ? `fav:${loadSeq}` : '';

  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;
    let active = true;

    fetchMyFavorites()
      .then((data) => {
        if (active) {
          setLoadedState({
            key: requestKey,
            items: Array.isArray(data) ? data : [],
          });
        }
      })
      .catch((err) => {
        console.warn('Không thể tải danh sách yêu thích:', err);
        if (active) {
          setLoadedState({ key: requestKey, items: [] });
        }
      });

    return () => {
      active = false;
    };
  }, [isOpen, isAuthenticated, requestKey]);

  useEffect(() => {
    const handleFavChange = () => {
      if (!isAuthenticated) return;
      setLoadSeq((s) => s + 1);
    };
    window.addEventListener('smart_tourism_favorite_changed', handleFavChange);
    return () => {
      window.removeEventListener('smart_tourism_favorite_changed', handleFavChange);
    };
  }, [isAuthenticated]);

  const favorites = isAuthenticated && loadedState?.key === requestKey ? loadedState.items : [];
  const loading = Boolean(isOpen && isAuthenticated && loadedState?.key !== requestKey);

  const removeFavorite = useCallback(
    async (poiId: number) => {
      setRemovingId(poiId);
      try {
        await toggleFavorite(poiId, false);
        setLoadedState((prev) =>
          prev ? { ...prev, items: prev.items.filter((p) => p.poiId !== poiId) } : prev
        );
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('smart_tourism_favorite_changed', {
              detail: { poiId, isFavorite: false },
            })
          );
        }
        setToastMessage(removedMessage);
        setTimeout(() => setToastMessage(null), 3000);
      } catch (err) {
        console.error('Lỗi khi bỏ lưu quán:', err);
      } finally {
        setRemovingId(null);
      }
    },
    [removedMessage]
  );

  return {
    isAuthenticated,
    openLoginModal,
    favorites,
    loading,
    removingId,
    toastMessage,
    removeFavorite,
  };
}
