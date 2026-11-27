'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { APP_EVENTS } from '@/lib/constants';
import { useLanguage } from '@/providers';
import { fetchCategories, fetchPois } from '../api/pois-api';
import type { Category, PoiSummary } from '../types';

export function usePoisCatalog() {
  const { language } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [places, setPlaces] = useState<PoiSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [cats, pois] = await Promise.all([
        fetchCategories().catch(() => []),
        fetchPois().catch(() => []),
      ]);
      setCategories(cats);
      setPlaces(pois);
    } catch (err) {
      console.error('Lỗi khi tải danh sách địa điểm:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories().catch(() => []), fetchPois().catch(() => [])])
      .then(([cats, pois]) => {
        if (active) {
          setCategories(cats);
          setPlaces(pois);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleUpdate = () => {
      refresh();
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
  }, [language, refresh]);

  const filteredPlaces = useMemo(() => {
    const q = search.toLowerCase();
    return places.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.categoryName?.toLowerCase().includes(q);
      const matchCategory =
        selectedCategoryId === 'all' ||
        categories.find((c) => c.id === selectedCategoryId)?.name === p.categoryName;
      return matchSearch && matchCategory;
    });
  }, [places, search, selectedCategoryId, categories]);

  return {
    categories,
    places,
    filteredPlaces,
    loading,
    search,
    setSearch,
    selectedCategoryId,
    setSelectedCategoryId,
  };
}
