'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { useIsClient } from '@/hooks';
import { useLanguage } from '@/providers';
import { getAudioStreamUrl } from '../api/pois-api';
import { usePoiDetail, type PoiDetailTab } from '../hooks/use-poi-detail';
import PoiInfoTab from './tabs/PoiInfoTab';
import PoiMenuTab from './tabs/PoiMenuTab';
import PoiReviewsTab from './tabs/PoiReviewsTab';
import PoiAiTab from './tabs/PoiAiTab';
import PoiBadgeModal from './PoiBadgeModal';

interface PoiDetailModalProps {
  poiId: number | string | null;
  initialTab?: PoiDetailTab;
  onClose: () => void;
  onNavigate?: (poi: { lat: number; lng: number; name: string }) => void;
}

export default function PoiDetailModal({
  poiId,
  initialTab = 'info',
  onClose,
  onNavigate,
}: PoiDetailModalProps) {
  const { language, tk } = useLanguage();
  const isClient = useIsClient();

  const {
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
  } = usePoiDetail(poiId, initialTab, language);

  if (!poiId || !isClient) return null;

  const displayReviewCount = reviewsData !== null ? reviewsData.totalCount : (detail?.reviewCount ?? 0);
  const displayAvgRating =
    reviewsData && reviewsData.totalCount > 0
      ? reviewsData.items.length > 0
        ? Number((reviewsData.items.reduce((acc, r) => acc + r.rating, 0) / reviewsData.items.length).toFixed(1))
        : Number((detail?.avgRating ?? 5.0).toFixed(1))
      : detail?.avgRating
        ? Number(detail.avgRating.toFixed(1))
        : 0;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <audio
        ref={audioRef}
        src={poiId ? getAudioStreamUrl(poiId, language) : undefined}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setAudioProgress(audioRef.current.currentTime);
            setAudioDuration(audioRef.current.duration || 0);
          }
        }}
        onEnded={() => {
          setIsPlayingAudio(false);
          setAudioProgress(0);
        }}
      />

      <div className="relative w-full max-w-2xl max-h-[92vh] sm:max-h-[85vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 w-9 h-9 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition cursor-pointer backdrop-blur-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="relative h-48 sm:h-60 w-full shrink-0 bg-slate-900 overflow-hidden">
          {detail?.thumbnailUrl ? (
            <img src={detail.thumbnailUrl} alt={detail.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-blue-700 to-indigo-500 flex items-center justify-center text-white/50 text-4xl">
              📍
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-blue-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {detail?.categoryName || 'Địa điểm'}
              </span>
              {displayReviewCount > 0 && displayAvgRating > 0 ? (
                <span className="bg-amber-400 text-slate-950 text-xs font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                  ★ {displayAvgRating.toFixed(1)}
                  <span className="text-[10px] font-medium text-slate-800">({displayReviewCount})</span>
                </span>
              ) : (
                <span className="bg-slate-900/60 backdrop-blur-md text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-white/20">
                  ★ Mới (Chưa có đánh giá)
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
              {detail?.name || 'Đang tải...'}
            </h2>
            <p className="text-xs text-slate-300 truncate mt-0.5">
              📍 {detail?.address || 'Quận 4, TP. Hồ Chí Minh'}
            </p>
          </div>
        </div>

        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            type="button"
            onClick={() => {
              if (detail && onNavigate) {
                onNavigate({ lat: detail.latitude, lng: detail.longitude, name: detail.name });
                onClose();
              }
            }}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition shrink-0 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
            <span>{tk('poi_btn_navigate')}</span>
          </button>

          <button
            type="button"
            onClick={togglePlayAudio}
            className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition shrink-0 cursor-pointer ${
              isPlayingAudio
                ? 'bg-emerald-600 text-white animate-pulse'
                : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-100'
            }`}
          >
            {isPlayingAudio ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                <span>{tk('poi_btn_pause')}</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                <span>{tk('poi_btn_audio')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCheckin}
            disabled={checkingIn}
            className="flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs px-3 py-2 rounded-xl shadow-xs transition active:scale-95 shrink-0 cursor-pointer disabled:opacity-50"
          >
            <span>🎯</span>
            <span>{checkingIn ? tk('poi_btn_checkin_loading') : tk('poi_btn_checkin')}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFav}
            className={`p-2 rounded-xl border transition shrink-0 cursor-pointer ${
              isFav ? 'bg-rose-50 border-rose-300 text-rose-600' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
            }`}
            title={tk('poi_btn_save')}
          >
            <svg className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {isPlayingAudio && audioDuration > 0 && (
          <div className="bg-emerald-50 px-4 py-1.5 border-b border-emerald-100 flex items-center justify-between text-[11px] text-emerald-900">
            <span className="font-semibold">{tk('poi_audio_playing')}</span>
            <span>{Math.floor(audioProgress)}s / {Math.floor(audioDuration)}s</span>
          </div>
        )}

        {checkinResult && (
          <div className="bg-emerald-100 border-b border-emerald-300 text-emerald-900 px-4 py-2 text-xs flex items-center justify-between animate-fadeIn">
            <span>🎉 {checkinResult.message}</span>
            <button type="button" onClick={() => setCheckinResult(null)} className="font-bold text-emerald-700 ml-2 cursor-pointer">✕</button>
          </div>
        )}
        {checkinError && (
          <div className="bg-amber-100 border-b border-amber-300 text-amber-900 px-4 py-2 text-xs flex items-center justify-between">
            <span>⚠️ {checkinError}</span>
            <button type="button" onClick={() => setCheckinError(null)} className="font-bold text-amber-700 ml-2 cursor-pointer">✕</button>
          </div>
        )}

        <div className="flex border-b border-slate-200 bg-white shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition cursor-pointer ${
              activeTab === 'info' ? 'border-blue-600 text-blue-600 bg-blue-50/40' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tk('poi_tab_info')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition cursor-pointer ${
              activeTab === 'menu' ? 'border-blue-600 text-blue-600 bg-blue-50/40' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tk('poi_tab_menu')} {menu ? `(${menu.categories?.reduce((acc, c) => acc + c.dishes.length, 0) || 0})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition cursor-pointer ${
              activeTab === 'reviews' ? 'border-blue-600 text-blue-600 bg-blue-50/40' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tk('poi_tab_reviews')} ({displayReviewCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition cursor-pointer flex items-center justify-center gap-1 ${
              activeTab === 'ai' ? 'border-purple-600 text-purple-600 bg-purple-50/40' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>✨</span>
            <span>{tk('poi_tab_ai')}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-50/50">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
              <span className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span>{tk('poi_syncing')}</span>
            </div>
          ) : (
            <>
              {activeTab === 'info' && detail && <PoiInfoTab detail={detail} />}
              {activeTab === 'menu' && menu && <PoiMenuTab menu={menu} />}
              {activeTab === 'reviews' && (
                <PoiReviewsTab
                  poiId={poiId}
                  reviewsData={reviewsData}
                  setReviewsData={setReviewsData}
                />
              )}
              {activeTab === 'ai' && <PoiAiTab poiId={poiId} poiName={detail?.name} />}
            </>
          )}
        </div>
      </div>

      {showBadgesModal && (
        <PoiBadgeModal badges={showBadgesModal} onClose={() => setShowBadgesModal(null)} />
      )}
    </div>,
    document.body
  );
}
