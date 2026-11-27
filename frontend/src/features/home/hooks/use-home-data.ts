'use client';

import { useState, useEffect, useCallback } from 'react';
import { APP_EVENTS } from '@/lib/constants';
import { useLanguage } from '@/providers';
import {
  checkHealth,
  fetchPois,
  type HealthStatus,
  type PoiSummary,
} from '@/features/pois';
import { fetchTours, type TourSummary } from '@/features/tours';

export function useHomeData() {
  const { language } = useLanguage();
  const [pois, setPois] = useState<PoiSummary[]>([]);
  const [tours, setTours] = useState<TourSummary[]>([]);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [hData, pData, tData] = await Promise.all([
        checkHealth(),
        fetchPois().catch(() => []),
        fetchTours().catch(() => []),
      ]);
      setHealth(hData);
      setPois(pData);
      setTours(tData);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu trang chủ:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      checkHealth(),
      fetchPois().catch(() => []),
      fetchTours().catch(() => []),
    ])
      .then(([hData, pData, tData]) => {
        if (active) {
          setHealth(hData);
          setPois(pData);
          setTours(tData);
        }
      })
      .catch((err) => {
        console.error('Lỗi khi tải dữ liệu trang chủ:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleUpdate = () => {
      reload();
    };
    window.addEventListener(APP_EVENTS.poiUpdated, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('focus', handleUpdate);

    return () => {
      active = false;
      window.removeEventListener(APP_EVENTS.poiUpdated, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('focus', handleUpdate);
    };
  }, [language, reload]);

  return {
    pois,
    tours,
    health,
    loading,
  };
}
