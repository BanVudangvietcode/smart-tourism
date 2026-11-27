'use client';

import React, { useCallback } from 'react';
import { useLanguage } from '@/providers';
import { useAuth } from '../hooks/auth-context';
import { useGoogleAuth } from '../hooks/use-google-auth';

interface LoginModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  title?: string;
  subtitle?: string;
}

export default function LoginModal({ isOpen, onClose, title, subtitle }: LoginModalProps = {}) {
  const { isLoginModalOpen, closeLoginModal } = useAuth();
  const { tk } = useLanguage();

  const showModal = isOpen !== undefined ? isOpen : isLoginModalOpen;
  const handleClose = useCallback(() => {
    if (onClose) onClose();
    else closeLoginModal();
  }, [onClose, closeLoginModal]);

  const { googleBtnRef, loading, error, setError } = useGoogleAuth({
    enabled: showModal,
    buttonWidth: 320,
    delayMs: 200,
    onSuccess: handleClose,
  });

  if (!showModal) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 sm:p-8 shadow-2xl relative animate-scaleUp">
        <button
          onClick={() => {
            handleClose();
            setError('');
          }}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-500/20 text-white text-2xl">
            ✨
          </div>
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            {title || tk('login_title')}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto leading-relaxed">
            {subtitle || 'Đăng nhập nhanh 1-chạm bằng tài khoản Google để lưu địa điểm yêu thích và đánh giá.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl flex items-start gap-2">
            <span>⚠️</span>
            <span className="flex-1 font-medium">{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center min-h-[50px]">
            <div ref={googleBtnRef} className="w-full flex justify-center" />
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 text-xs text-blue-600 font-bold py-2">
              <span className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span>Đang xử lý đăng nhập...</span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleClose()}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              Tiếp tục với tư cách Khách
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-[10px] text-slate-400">
          {tk('login_terms')}{' '}
          <span className="text-slate-600 font-semibold">{tk('login_terms_link')}</span> &amp;{' '}
          <span className="text-slate-600 font-semibold">{tk('login_privacy_link')}</span>
        </p>
      </div>
    </div>
  );
}
