'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/config/routes';
import { adminEvictCache } from '../api/admin-api';
import { useAdminDashboard } from '../hooks/use-admin-dashboard';
import AdminFooter from './AdminFooter';
import AdminLoginGuard from './AdminLoginGuard';
import AdminSidebar from './AdminSidebar';
import AdminAudioModal from './modals/AdminAudioModal';
import AdminCategoryModal from './modals/AdminCategoryModal';
import AdminDishModal from './modals/AdminDishModal';
import AdminMetricModal from './modals/AdminMetricModal';
import AdminPoiModal from './modals/AdminPoiModal';
import AdminPoiTypeModal from './modals/AdminPoiTypeModal';
import AdminTourDetailModal from './modals/AdminTourDetailModal';
import AdminTourModal from './modals/AdminTourModal';
import AdminDashboardView from './views/AdminDashboardView';
import AdminMenuView from './views/AdminMenuView';
import AdminPoisView from './views/AdminPoisView';
import AdminSettingsView from './views/AdminSettingsView';
import AdminToursView from './views/AdminToursView';
import AdminUsersView from './views/AdminUsersView';

export default function AdminDashboardShell() {
  const router = useRouter();
  const dashboard = useAdminDashboard();

  const {
    user,
    isAuthenticated,
    isLoading,
    logout,
    mainRef,
    isSidebarOpen,
    setIsSidebarOpen,
    activeSidebar,
    setActiveSidebar,
    bottomTab,
    setBottomTab,
    globalSearch,
    setGlobalSearch,
    toast,
    showNotification,
    activeVisitors,
    pois,
    filteredPois,
    tours,
    categoriesList,
    poiTypesList,
    selectedPoiId,
    setSelectedPoiId,
    currentDishes,
    cacheEvicting,
    cachePattern,
    setCachePattern,
    ocrPoiId,
    setOcrPoiId,
    ocrFile,
    setOcrFile,
    ocrLoading,
    ocrItems,
    setOcrItems,
    showCategoryModal,
    setShowCategoryModal,
    showPoiTypeModal,
    setShowPoiTypeModal,
    showPoiModal,
    setShowPoiModal,
    editingPoi,
    setEditingPoi,
    poiImageFiles,
    setPoiImageFiles,
    poiAudioFile,
    setPoiAudioFile,
    poiFormData,
    setPoiFormData,
    audioPoiId,
    setAudioPoiId,
    showDishModal,
    setShowDishModal,
    dishFormData,
    setDishFormData,
    showTourModal,
    setShowTourModal,
    tourSubmitting,
    activeDetailTour,
    setActiveDetailTour,
    loadingDetailTourId,
    tourFormData,
    setTourFormData,
    metricModalType,
    setMetricModalType,
    audioStats,
    dwellStats,
    topHotspots,
    systemOverview,
    loadCategories,
    loadPoiTypes,
    refreshPois,
    handleQuickCacheEvict,
    handleEvictCachePattern,
    handleScanMenuOcr,
    handleSaveOcrDishes,
    openCreatePoiModal,
    openEditPoiModal,
    handleSavePoi,
    handleDeletePoi,
    handleCreateDish,
    handleDeleteDish,
    openCreateTourModal,
    handleAddTourStop,
    handleRemoveTourStop,
    handleSaveTour,
    handleDeleteTour,
    handleViewTourDetail,
  } = dashboard;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-purple-400 text-xs font-bold">
          <span className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <span>Đang xác thực quyền Quản trị viên...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <AdminLoginGuard />;
  }

  return (
    <div className="h-screen bg-[#f4f7fa] text-slate-800 flex flex-col font-sans antialiased overflow-hidden">
      <header className="h-16 shrink-0 bg-white border-b border-slate-200/90 px-3 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95 cursor-pointer border border-slate-200 shadow-xs"
            title="Bấm để ẩn / hiện thanh menu quản trị"
          >
            {isSidebarOpen ? (
              <span className="text-base font-black">✕</span>
            ) : (
              <div className="flex flex-col gap-1 items-center justify-center">
                <span className="w-4 h-0.5 bg-slate-700 rounded-full" />
                <span className="w-4 h-0.5 bg-slate-700 rounded-full" />
                <span className="w-4 h-0.5 bg-slate-700 rounded-full" />
              </div>
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-black text-base shadow-sm">
              🍲
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-sm sm:text-base tracking-tight">
                  FoodTour Q4
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
                  Admin
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-none hidden sm:block">
                Flash Able Admin Portal
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-md mx-2 hidden sm:block">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 text-xs">
              🔍
            </span>
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Tìm kiếm quán ăn, món ăn, tour, tọa độ..."
              className="w-full bg-slate-100/80 border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={handleQuickCacheEvict}
            disabled={cacheEvicting}
            className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs px-3 py-2 rounded-xl shadow-xs transition active:scale-95 cursor-pointer disabled:opacity-50"
            title="Xóa nhanh Redis cache cho POIs, Thực đơn và Tour"
          >
            <span className={cacheEvicting ? 'animate-spin' : ''}>⚡</span>
            <span className="hidden md:inline">
              {cacheEvicting ? 'Đang xóa...' : 'Xóa Cache'}
            </span>
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-md shadow-purple-500/20">
                {user?.displayName
                  ? (() => {
                      const words = user.displayName.trim().split(' ').filter(Boolean);
                      if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
                      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
                    })()
                  : 'AD'}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div className="hidden lg:block text-left">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-slate-800 leading-none">
                  {user?.displayName || 'Quản Trị Viên'}
                </p>
                <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-black border border-purple-200">
                  {user?.role === 'ADMIN' ? '⚡ Admin' : 'Thành viên'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 font-medium truncate max-w-[150px]">
                {user?.email || 'admin@saigonwhispers.vn'}
              </p>
            </div>
            <Link
              href={ROUTES.home}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition text-xs font-bold cursor-pointer"
              title="Về ứng dụng du khách"
            >
              🌐
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push(ROUTES.home);
              }}
              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 transition text-xs font-bold cursor-pointer"
              title="Đăng xuất quản trị viên"
            >
              🚪
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden min-h-0">
        <AdminSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeSidebar={activeSidebar}
          setActiveSidebar={(tab) => setActiveSidebar(tab)}
          poisCount={pois.length}
          toursCount={tours.length}
          onLogout={() => {
            logout();
            router.push(ROUTES.home);
          }}
        />

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-7xl mx-auto w-full pb-16"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>☰</span>
                <span className="hidden sm:inline">Mở </span>
                <span>Menu</span>
              </button>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-bold text-slate-700 capitalize truncate">
                {activeSidebar === 'dashboard' ? 'Tổng Quan Dashboard' : activeSidebar}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 hidden md:inline shrink-0">
              Cập nhật dữ liệu thời gian thực từ PostGIS &amp; Redis
            </span>
          </div>

          {activeSidebar === 'dashboard' && (
            <AdminDashboardView
              activeVisitors={activeVisitors}
              audioStats={audioStats}
              topHotspots={topHotspots}
              dwellStats={dwellStats}
              systemOverview={systemOverview}
              onSelectMetric={(m) => setMetricModalType(m)}
              bottomTab={bottomTab}
              setBottomTab={setBottomTab}
              pois={pois}
              filteredPois={filteredPois}
              ocrPoiId={ocrPoiId}
              setOcrPoiId={setOcrPoiId}
              ocrFile={ocrFile}
              setOcrFile={setOcrFile}
              ocrLoading={ocrLoading}
              ocrItems={ocrItems}
              setOcrItems={setOcrItems}
              onScanMenuOcr={() => handleScanMenuOcr()}
              onSaveOcrDishes={handleSaveOcrDishes}
              onOpenCategoryModal={() => setShowCategoryModal(true)}
              onOpenPoiTypeModal={() => setShowPoiTypeModal(true)}
              onOpenCreatePoiModal={openCreatePoiModal}
              onOpenEditPoiModal={openEditPoiModal}
              onDeletePoi={handleDeletePoi}
              onOpenAudioModal={(id) => setAudioPoiId(id)}
              selectedPoiId={selectedPoiId}
              onSelectPoiId={(id) => setSelectedPoiId(id)}
              dishes={currentDishes}
              onOpenAddDishModal={() => setShowDishModal(true)}
              onDeleteDish={handleDeleteDish}
              cachePattern={cachePattern}
              setCachePattern={setCachePattern}
              onEvictCache={handleEvictCachePattern}
            />
          )}

          {activeSidebar === 'pois' && (
            <AdminPoisView
              filteredPois={filteredPois}
              onOpenCategoryModal={() => setShowCategoryModal(true)}
              onOpenPoiTypeModal={() => setShowPoiTypeModal(true)}
              onOpenCreatePoiModal={openCreatePoiModal}
              onOpenEditPoiModal={openEditPoiModal}
              onDeletePoi={handleDeletePoi}
              onOpenAudioModal={(id) => setAudioPoiId(id)}
            />
          )}

          {activeSidebar === 'menu' && (
            <AdminMenuView
              bottomTab={bottomTab}
              setBottomTab={setBottomTab}
              pois={pois}
              selectedPoiId={selectedPoiId}
              onSelectPoiId={(id) => setSelectedPoiId(id)}
              dishes={currentDishes}
              onOpenAddDishModal={() => setShowDishModal(true)}
              onDeleteDish={handleDeleteDish}
              ocrPoiId={ocrPoiId}
              setOcrPoiId={setOcrPoiId}
              ocrFile={ocrFile}
              setOcrFile={setOcrFile}
              ocrLoading={ocrLoading}
              ocrItems={ocrItems}
              setOcrItems={setOcrItems}
              onScanMenuOcr={() => handleScanMenuOcr()}
              onSaveOcrDishes={handleSaveOcrDishes}
            />
          )}

          {activeSidebar === 'tours' && (
            <AdminToursView
              tours={tours}
              openCreateTourModal={openCreateTourModal}
              handleViewTourDetail={handleViewTourDetail}
              loadingDetailTourId={loadingDetailTourId}
              handleDeleteTour={handleDeleteTour}
            />
          )}

          {activeSidebar === 'users' && <AdminUsersView />}

          {activeSidebar === 'settings' && (
            <AdminSettingsView
              adminEvictCache={adminEvictCache}
              showNotification={showNotification}
            />
          )}

          <AdminFooter
            poisCount={pois.length}
            toursCount={tours.length}
            onScrollToTop={() => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            onEvictCache={() => handleEvictCachePattern('poi:*')}
          />
        </main>
      </div>

      {showPoiModal && (
        <AdminPoiModal
          editingPoi={editingPoi}
          poiFormData={poiFormData}
          setPoiFormData={setPoiFormData}
          poiImageFiles={poiImageFiles}
          setPoiImageFiles={setPoiImageFiles}
          poiAudioFile={poiAudioFile}
          setPoiAudioFile={setPoiAudioFile}
          categoriesList={categoriesList}
          poiTypesList={poiTypesList}
          onOpenCategoryModal={() => setShowCategoryModal(true)}
          onOpenPoiTypeModal={() => setShowPoiTypeModal(true)}
          onClose={() => {
            setShowPoiModal(false);
            setEditingPoi(null);
          }}
          onSave={handleSavePoi}
        />
      )}

      {audioPoiId !== null && (
        <AdminAudioModal
          poiId={audioPoiId}
          poiName={pois.find((p) => p.id === audioPoiId)?.name}
          onClose={() => setAudioPoiId(null)}
          onSuccess={refreshPois}
          showNotification={showNotification}
        />
      )}

      {showCategoryModal && (
        <AdminCategoryModal
          categoriesList={categoriesList}
          onClose={() => setShowCategoryModal(false)}
          onRefresh={loadCategories}
          showNotification={showNotification}
        />
      )}

      {showPoiTypeModal && (
        <AdminPoiTypeModal
          poiTypesList={poiTypesList}
          onClose={() => setShowPoiTypeModal(false)}
          onRefresh={loadPoiTypes}
          showNotification={showNotification}
        />
      )}

      {showTourModal && (
        <AdminTourModal
          pois={pois}
          tourFormData={tourFormData}
          setTourFormData={setTourFormData}
          tourSubmitting={tourSubmitting}
          onClose={() => setShowTourModal(false)}
          onSave={handleSaveTour}
          onAddStop={handleAddTourStop}
          onRemoveStop={handleRemoveTourStop}
        />
      )}

      {activeDetailTour && (
        <AdminTourDetailModal
          tour={activeDetailTour}
          onClose={() => setActiveDetailTour(null)}
        />
      )}

      {showDishModal && (
        <AdminDishModal
          dishFormData={dishFormData}
          setDishFormData={setDishFormData}
          onClose={() => setShowDishModal(false)}
          onSave={handleCreateDish}
        />
      )}

      {metricModalType !== null && (
        <AdminMetricModal
          metricModalType={metricModalType}
          activeVisitors={activeVisitors}
          tours={tours}
          topHotspots={topHotspots}
          pois={pois}
          onEditPoi={openEditPoiModal}
          onClose={() => setMetricModalType(null)}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-bold text-white ${
              toast.type === 'success'
                ? 'bg-emerald-600 shadow-emerald-500/20'
                : toast.type === 'error'
                ? 'bg-rose-600 shadow-rose-500/20'
                : 'bg-blue-600 shadow-blue-500/20'
            }`}
          >
            <span>{toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
