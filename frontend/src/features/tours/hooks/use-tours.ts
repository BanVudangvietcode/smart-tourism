'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getErrorMessage } from '@/lib/utils';
import { useLanguage } from '@/providers';
import {
  fetchTourDetail,
  fetchTourReviews,
  fetchTours,
  postTourReview,
} from '../api/tours-api';
import type { TourDetail, TourReviewListResponse, TourSummary } from '../types';

export function useTours() {
  const { language } = useLanguage();
  const [tours, setTours] = useState<TourSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTourDetail, setActiveTourDetail] = useState<TourDetail | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<number | null>(null);
  const activeTourIdRef = useRef<number | null>(null);

  const [tourDetailTab, setTourDetailTab] = useState<'stops' | 'reviews'>('stops');
  const [tourReviews, setTourReviews] = useState<TourReviewListResponse | null>(null);
  const [tourRating, setTourRating] = useState<number>(5);
  const [tourComment, setTourComment] = useState<string>('');
  const [tourIsAnonymous, setTourIsAnonymous] = useState<boolean>(false);
  const [submittingTourReview, setSubmittingTourReview] = useState<boolean>(false);
  const [tourReviewSuccess, setTourReviewSuccess] = useState<boolean>(false);

  useEffect(() => {
    activeTourIdRef.current = activeTourDetail?.id ?? null;
  }, [activeTourDetail]);

  const reloadTours = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTours();
      setTours(data);
    } catch (err) {
      console.error('Lỗi khi tải danh sách tour:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchTours()
      .then((data) => {
        if (active) setTours(data);
      })
      .catch((err) => {
        console.error('Lỗi khi tải danh sách tour:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const currentDetailId = activeTourIdRef.current;
    if (currentDetailId) {
      fetchTourDetail(currentDetailId)
        .then((detail) => {
          if (active) setActiveTourDetail(detail);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [language]);

  const openTourDetail = useCallback(async (tourId: number) => {
    setLoadingDetailId(tourId);
    setTourDetailTab('stops');
    setTourComment('');
    setTourReviewSuccess(false);
    try {
      const [detail, reviews] = await Promise.all([
        fetchTourDetail(tourId),
        fetchTourReviews(tourId).catch(() => null),
      ]);
      setActiveTourDetail(detail);
      setTourReviews(reviews);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Không thể tải chi tiết tour'));
    } finally {
      setLoadingDetailId(null);
    }
  }, []);

  const submitTourReview = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!activeTourDetail || !tourComment.trim()) return;
      setSubmittingTourReview(true);
      try {
        await postTourReview(activeTourDetail.id, {
          rating: tourRating,
          comment: tourComment.trim(),
          isAnonymous: tourIsAnonymous,
        });
        setTourReviewSuccess(true);
        setTourComment('');
        const updated = await fetchTourReviews(activeTourDetail.id);
        setTourReviews(updated);
        setTimeout(() => setTourReviewSuccess(false), 4000);
      } catch (err: unknown) {
        alert(getErrorMessage(err, 'Lỗi khi gửi đánh giá'));
      } finally {
        setSubmittingTourReview(false);
      }
    },
    [activeTourDetail, tourComment, tourIsAnonymous, tourRating]
  );

  return {
    tours,
    loading,
    reloadTours,
    activeTourDetail,
    setActiveTourDetail,
    loadingDetailId,
    openTourDetail,
    tourDetailTab,
    setTourDetailTab,
    tourReviews,
    tourRating,
    setTourRating,
    tourComment,
    setTourComment,
    tourIsAnonymous,
    setTourIsAnonymous,
    submittingTourReview,
    tourReviewSuccess,
    submitTourReview,
  };
}
