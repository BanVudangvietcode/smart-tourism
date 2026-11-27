'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getErrorMessage } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import {
  checkinPoi,
  checkFavoriteStatus,
  fetchPoiDetail,
  fetchPoiMenu,
  fetchPoiReviews,
  toggleFavorite,
  trackAudioListen,
} from '../api/pois-api';
import type {
  Badge,
  CheckinResult,
  PoiDetail,
  PoiMenuResponse,
  ReviewPageResponse,
} from '../types';

export type PoiDetailTab = 'info' | 'menu' | 'reviews' | 'ai';

interface LoadedPoiBundle {
  key: string;
  detail: PoiDetail | null;
  menu: PoiMenuResponse | null;
  reviewsData: ReviewPageResponse | null;
  isFav: boolean;
}

export function usePoiDetail(
  poiId: number | string | null,
  initialTab: PoiDetailTab,
  language: string
) {
  const { deviceId, isAuthenticated, openLoginModal } = useAuth();
  const [tabSelection, setTabSelection] = useState<{ key: string; tab: PoiDetailTab } | null>(null);
  const currentTabKey = `${String(poiId ?? '')}:${initialTab}`;
  const activeTab = tabSelection?.key === currentTabKey ? tabSelection.tab : initialTab;
  const setActiveTab = useCallback(
    (tab: PoiDetailTab) => setTabSelection({ key: currentTabKey, tab }),
    [currentTabKey]
  );

  const fetchKey = poiId ? `${poiId}:${isAuthenticated}:${language}` : '';
  const [bundle, setBundle] = useState<LoadedPoiBundle | null>(null);
  const [reviewsOverride, setReviewsOverride] = useState<{
    key: string;
    data: ReviewPageResponse | null;
  } | null>(null);
  const [favOverride, setFavOverride] = useState<{ key: string; isFav: boolean } | null>(null);

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [checkingIn, setCheckingIn] = useState(false);
  const [checkinResult, setCheckinResult] = useState<CheckinResult | null>(null);
  const [checkinError, setCheckinError] = useState<string | null>(null);
  const [showBadgesModal, setShowBadgesModal] = useState<Badge[] | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    return () => {
      setIsPlayingAudio(false);
      setAudioProgress(0);
    };
  }, [poiId, language]);

  useEffect(() => {
    if (!poiId) return;
    let active = true;

    Promise.all([
      fetchPoiDetail(Number(poiId)),
      fetchPoiMenu(Number(poiId)).catch(() => null),
      fetchPoiReviews(Number(poiId)).catch(() => null),
      isAuthenticated ? checkFavoriteStatus(Number(poiId)).catch(() => false) : Promise.resolve(false),
    ])
      .then(([detailData, menuData, reviewsRes, favStatus]) => {
        if (!active) return;
        setBundle({
          key: fetchKey,
          detail: detailData,
          menu: menuData,
          reviewsData: reviewsRes,
          isFav: Boolean(favStatus),
        });
        setCheckinResult(null);
        setCheckinError(null);
      })
      .catch((err) => {
        console.error('Failed to load POI details:', err);
        if (active) {
          setBundle({
            key: fetchKey,
            detail: null,
            menu: null,
            reviewsData: null,
            isFav: false,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [poiId, isAuthenticated, fetchKey]);

  const loading = Boolean(poiId) && bundle?.key !== fetchKey;
  const detail = bundle?.key === fetchKey ? bundle.detail : null;
  const menu = bundle?.key === fetchKey ? bundle.menu : null;
  const reviewsData =
    reviewsOverride?.key === fetchKey
      ? reviewsOverride.data
      : bundle?.key === fetchKey
        ? bundle.reviewsData
        : null;
  const isFav =
    favOverride?.key === fetchKey
      ? favOverride.isFav
      : bundle?.key === fetchKey
        ? bundle.isFav
        : false;

  const setReviewsData: React.Dispatch<React.SetStateAction<ReviewPageResponse | null>> = useCallback(
    (updater) => {
      const next =
        typeof updater === 'function' ? updater(reviewsData) : updater;
      setReviewsOverride({ key: fetchKey, data: next });
    },
    [fetchKey, reviewsData]
  );

  const handleToggleFav = async () => {
    if (!poiId) return;
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }
    const targetState = !isFav;
    setFavOverride({ key: fetchKey, isFav: targetState });
    try {
      const res = await toggleFavorite(Number(poiId), targetState);
      setFavOverride({ key: fetchKey, isFav: res.isFavorite });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('smart_tourism_favorite_changed', {
            detail: { poiId: Number(poiId), isFavorite: res.isFavorite },
          })
        );
      }
    } catch {
      setFavOverride({ key: fetchKey, isFav: !targetState });
    }
  };

  const togglePlayAudio = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlayingAudio(true);
      if (poiId) {
        trackAudioListen({
          deviceId: deviceId || 'anonymous',
          poiId: Number(poiId),
          durationSeconds: Math.floor(audioDuration || 30),
          completed: false,
          triggerType: 'MANUAL',
        });
      }
    }
  };

  const executeCheckin = async (lat: number, lng: number) => {
    if (!poiId) return;
    setCheckingIn(true);
    setCheckinError(null);
    setCheckinResult(null);

    try {
      const res = await checkinPoi(Number(poiId), lat, lng);
      setCheckinResult(res);
      if (res.newlyUnlockedBadges && res.newlyUnlockedBadges.length > 0) {
        setShowBadgesModal(res.newlyUnlockedBadges);
      }
    } catch (err: unknown) {
      setCheckinError(getErrorMessage(err, 'Lỗi check-in'));
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckin = () => {
    if (!navigator.geolocation) {
      setCheckinError('Thiết bị của bạn không hỗ trợ định vị GPS');
      return;
    }

    setCheckingIn(true);
    setCheckinError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        executeCheckin(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        if (detail) {
          executeCheckin(detail.latitude, detail.longitude);
        } else {
          setCheckinError('Không thể lấy tọa độ GPS. Vui lòng bật định vị.');
          setCheckingIn(false);
        }
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  return {
    activeTab,
    setActiveTab,
    detail,
    menu,
    reviewsData,
    setReviewsData,
    loading,
    isFav,
    handleToggleFav,
    audioRef,
    isPlayingAudio,
    setIsPlayingAudio,
    audioProgress,
    setAudioProgress,
    audioDuration,
    setAudioDuration,
    togglePlayAudio,
    checkingIn,
    checkinResult,
    setCheckinResult,
    checkinError,
    setCheckinError,
    handleCheckin,
    showBadgesModal,
    setShowBadgesModal,
  };
}
