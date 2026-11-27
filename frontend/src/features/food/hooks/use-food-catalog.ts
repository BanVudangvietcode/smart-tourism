'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { APP_EVENTS } from '@/lib/constants';
import { useLanguage } from '@/providers';
import { fetchPois, type PoiSummary } from '@/features/pois';

function isFoodPoi(p: PoiSummary): boolean {
  if (p.poiType === 'FOOD') return true;
  const cat = (p.categoryName || '').toLowerCase();
  return (
    cat.includes('ốc') ||
    cat.includes('snail') ||
    cat.includes('seafood') ||
    cat.includes('ẩm thực') ||
    cat.includes('phá lấu') ||
    cat.includes('offal') ||
    cat.includes('ăn vặt') ||
    cat.includes('snack') ||
    cat.includes('food')
  );
}

export function useFoodCatalog() {
  const { language } = useLanguage();
  const [foods, setFoods] = useState<PoiSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const allPois = await fetchPois();
      const foodPois = allPois.filter(isFoodPoi);
      setFoods(foodPois.length > 0 ? foodPois : allPois);
    } catch (err) {
      console.error('Lỗi khi tải quán ăn:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchPois()
      .then((allPois) => {
        if (!active) return;
        const foodPois = allPois.filter(isFoodPoi);
        setFoods(foodPois.length > 0 ? foodPois : allPois);
      })
      .catch((err) => {
        console.error('Lỗi khi tải quán ăn:', err);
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

  const categories = useMemo(() => {
    const set = new Set(foods.map((f) => f.categoryName).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [foods]);

  const filteredFoods = useMemo(() => {
    const q = search.toLowerCase();
    return foods.filter((f) => {
      const matchSearch = f.name.toLowerCase().includes(q) || f.address.toLowerCase().includes(q);
      const matchCategory = filterType === 'all' || f.categoryName === filterType;
      return matchSearch && matchCategory;
    });
  }, [foods, search, filterType]);

  return {
    categories,
    filteredFoods,
    loading,
    search,
    setSearch,
    filterType,
    setFilterType,
  };
}
