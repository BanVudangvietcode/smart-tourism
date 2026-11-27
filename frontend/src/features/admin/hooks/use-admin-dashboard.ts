'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { APP_EVENTS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import {
  fetchCategories,
  fetchPoiDetail,
  fetchPoiMenu,
  fetchPoiTypes,
  fetchPois,
  type PoiMenuResponse,
} from '@/features/pois';
import {
  createTour,
  deleteTour,
  fetchTourDetail,
  fetchTours,
  type CreateTourInput,
  type TourDetail,
  type TourSummary,
} from '@/features/tours';
import {
  adminCreateDish,
  adminCreatePoi,
  adminDeleteDish,
  adminDeletePoi,
  adminEvictCache,
  adminScanMenuOcr,
  adminUpdatePoi,
  adminUploadPoiImages,
  getDashboardSummary,
} from '../api/admin-api';
import { inferPoiTypeFromCategory } from '../constants';
import type {
  AdminBottomTab,
  AdminDishItem,
  AdminMetricType,
  AdminNotificationType,
  AdminPoiFormData,
  AdminPoiRow,
  AdminSidebarTab,
  Category,
  DashboardSummary,
  DishFormData,
  OcrDishItem,
  PoiTypeItem,
  ToastState,
} from '../types';

const INITIAL_POI_FORM: AdminPoiFormData = {
  name: '',
  slug: '',
  description: '',
  address: '',
  district: 'Quận 4',
  ward: 'Phường 4',
  phone: '',
  openingHours: '15:00 - 23:00',
  priceRangeMin: 30000,
  priceRangeMax: 150000,
  categoryId: 0,
  poiType: 'FOOD',
  latitude: 10.7612,
  longitude: 106.7025,
  audioScript: '',
  audioTitle: '',
  pinEmoji: '📍',
  pinColor: '#ea580c',
};

const INITIAL_DISH_FORM: DishFormData = {
  name: '',
  categoryName: 'Món chính',
  price: 65000,
  isSignature: true,
  description: 'Món ngon đậm đà truyền thống',
  allergens: 'Không',
  imageUrl: '',
};

const INITIAL_TOUR_FORM: CreateTourInput = {
  name: '',
  description: '',
  theme: 'FOOD',
  thumbnailUrl: '',
  isPublic: true,
  creatorName: 'Ban Quản Trị Smart Tourism',
  stops: [],
};

export function useAdminDashboard() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const mainRef = useRef<HTMLDivElement>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeSidebar, setActiveSidebar] = useState<AdminSidebarTab>('dashboard');
  const [bottomTab, setBottomTab] = useState<AdminBottomTab>('ocr');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null);
  const [activeVisitors, setActiveVisitors] = useState<number>(1);
  const [pois, setPois] = useState<AdminPoiRow[]>([]);
  const [tours, setTours] = useState<TourSummary[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [poiTypesList, setPoiTypesList] = useState<PoiTypeItem[]>([]);
  const [selectedPoiId, setSelectedPoiId] = useState<number | null>(null);
  const [selectedPoiMenu, setSelectedPoiMenu] = useState<PoiMenuResponse | null>(null);

  const [cacheEvicting, setCacheEvicting] = useState(false);
  const [cachePattern, setCachePattern] = useState('poi:*');

  const [ocrPoiId, setOcrPoiId] = useState<number>(1);
  const [ocrFile, setOcrFile] = useState<File | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrItems, setOcrItems] = useState<OcrDishItem[]>([]);

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showPoiTypeModal, setShowPoiTypeModal] = useState(false);
  const [showPoiModal, setShowPoiModal] = useState(false);
  const [editingPoi, setEditingPoi] = useState<AdminPoiRow | null>(null);
  const [poiImageFiles, setPoiImageFiles] = useState<File[]>([]);
  const [poiAudioFile, setPoiAudioFile] = useState<File | null>(null);
  const [poiFormData, setPoiFormData] = useState<AdminPoiFormData>(INITIAL_POI_FORM);

  const [audioPoiId, setAudioPoiId] = useState<number | null>(null);

  const [showDishModal, setShowDishModal] = useState(false);
  const [dishFormData, setDishFormData] = useState<DishFormData>(INITIAL_DISH_FORM);

  const [showTourModal, setShowTourModal] = useState(false);
  const [tourSubmitting, setTourSubmitting] = useState(false);
  const [activeDetailTour, setActiveDetailTour] = useState<TourDetail | null>(null);
  const [loadingDetailTourId, setLoadingDetailTourId] = useState<number | null>(null);
  const [tourFormData, setTourFormData] = useState<CreateTourInput>(INITIAL_TOUR_FORM);

  const [metricModalType, setMetricModalType] = useState<AdminMetricType | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const showNotification = useCallback((type: AdminNotificationType, message: string) => {
    setToast({ type, message });
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const data = await fetchCategories();
      setCategoriesList(data || []);
    } catch {
      // Ignore background refresh error
    }
  }, []);

  const loadPoiTypes = useCallback(async () => {
    try {
      const data = await fetchPoiTypes();
      setPoiTypesList(data || []);
    } catch {
      // Ignore background refresh error
    }
  }, []);

  const refreshPois = useCallback(async () => {
    const updated = await fetchPois();
    setPois(updated);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') return;
    let active = true;

    Promise.all([
      getDashboardSummary().catch(() => null),
      fetchPois().catch(() => []),
      fetchTours().catch(() => []),
      fetchCategories().catch(() => []),
      fetchPoiTypes().catch(() => []),
    ])
      .then(([statsRes, poiList, tourList, catList, poiTypeList]) => {
        if (!active) return;
        if (statsRes) setDashboardData(statsRes);
        setCategoriesList(catList || []);
        setPoiTypesList(poiTypeList || []);
        if (poiList) {
          setPois(poiList);
          if (poiList.length > 0) {
            setSelectedPoiId(poiList[0].id);
            setOcrPoiId(poiList[0].id);
          }
        }
        if (tourList) setTours(tourList);
      })
      .catch((err: unknown) => {
        if (active) {
          showNotification('error', `Lỗi kết nối: ${getErrorMessage(err)}`);
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.role, showNotification]);

  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/realtime/visitors');
      const handleVisitorEvent = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data) as { activeVisitors?: number };
          if (typeof data.activeVisitors === 'number') {
            setActiveVisitors(data.activeVisitors);
          }
        } catch {
          // Ignore malformed SSE frame
        }
      };
      eventSource.addEventListener('visitors', handleVisitorEvent);
      eventSource.onmessage = handleVisitorEvent;
    } catch (err) {
      console.warn('Không thể khởi tạo EventSource SSE:', err);
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  useEffect(() => {
    if (!selectedPoiId) return;
    let active = true;
    fetchPoiMenu(selectedPoiId)
      .then((data) => {
        if (active) setSelectedPoiMenu(data);
      })
      .catch(() => {
        if (active) setSelectedPoiMenu(null);
      });
    return () => {
      active = false;
    };
  }, [selectedPoiId]);

  const handleQuickCacheEvict = async () => {
    setCacheEvicting(true);
    try {
      await Promise.all([
        adminEvictCache('poi:*'),
        adminEvictCache('menu:*'),
        adminEvictCache('tour:*'),
      ]);
      showNotification('success', '⚡ Đã xóa sạch Redis Cache (poi:*, menu:*, tour:*)!');
    } catch (err: unknown) {
      showNotification('error', `Lỗi xóa cache: ${getErrorMessage(err)}`);
    } finally {
      setCacheEvicting(false);
    }
  };

  const handleEvictCachePattern = async (pattern: string) => {
    try {
      await adminEvictCache(pattern);
      showNotification('success', `Đã xóa cache với pattern "${pattern}"!`);
    } catch (err: unknown) {
      showNotification('error', `Lỗi: ${getErrorMessage(err)}`);
    }
  };

  const handleScanMenuOcr = async (fileToScan?: File) => {
    const targetFile = fileToScan || ocrFile;
    if (!targetFile) {
      showNotification('error', 'Vui lòng chọn ảnh thực đơn để AI quét!');
      return;
    }
    setOcrLoading(true);
    try {
      const res = await adminScanMenuOcr(ocrPoiId, targetFile);
      const dishesList = res?.detectedDishes || res?.dishes || [];
      if (dishesList.length > 0) {
        const stamp = Date.now();
        setOcrItems(
          dishesList.map((d, idx) => ({
            ...d,
            id: `ocr-${stamp}-${idx}`,
            selected: true,
          }))
        );
        showNotification(
          'success',
          `✨ AI Gemini Flash đã nhận diện ${dishesList.length} món ăn! (${res.poiName || ''})`
        );
      } else {
        showNotification('info', res?.note || 'Không nhận diện được món ăn nào từ ảnh.');
      }
    } catch (err: unknown) {
      showNotification('error', `Lỗi quét menu: ${getErrorMessage(err)}`);
    } finally {
      setOcrLoading(false);
    }
  };

  const handleSaveOcrDishes = async () => {
    const selected = ocrItems.filter((i) => i.selected);
    if (selected.length === 0) {
      showNotification('error', 'Chưa có món nào được chọn để lưu!');
      return;
    }
    try {
      for (const item of selected) {
        await adminCreateDish(ocrPoiId, {
          name: item.name,
          categoryName: item.categoryName || 'Món đặc trưng',
          price: Number(item.price) || 50000,
          isSignature: Boolean(item.isSignature),
          description: item.description || 'Món ăn trích xuất tự động qua AI OCR Gemini Flash',
          allergens: item.allergens || 'Không',
          imageUrl: '',
        });
      }
      showNotification('success', `🎉 Đã lưu thành công ${selected.length} món vào thực đơn quán!`);
      setOcrItems([]);
      setOcrFile(null);
      const updatedMenu = await fetchPoiMenu(ocrPoiId);
      setSelectedPoiMenu(updatedMenu);
    } catch (err: unknown) {
      showNotification('error', `Lỗi lưu món: ${getErrorMessage(err)}`);
    }
  };

  const openCreatePoiModal = async () => {
    setEditingPoi(null);
    let cats = categoriesList;
    let types = poiTypesList;

    if (cats.length === 0) {
      try {
        const fetchedCats = await fetchCategories();
        if (fetchedCats && fetchedCats.length > 0) {
          cats = fetchedCats;
          setCategoriesList(fetchedCats);
        }
      } catch {
        // Fallback to empty
      }
    }

    if (types.length === 0) {
      try {
        const fetchedTypes = await fetchPoiTypes();
        if (fetchedTypes && fetchedTypes.length > 0) {
          types = fetchedTypes;
          setPoiTypesList(fetchedTypes);
        }
      } catch {
        // Fallback to empty
      }
    }

    const firstCat = cats[0];
    const initialPoiType = firstCat
      ? inferPoiTypeFromCategory(firstCat.name, firstCat.slug)
      : types[0]?.code || 'FOOD';
    const initLat = Number((10.7615 + (Math.random() - 0.5) * 0.003).toFixed(5));
    const initLng = Number((106.703 + (Math.random() - 0.5) * 0.003).toFixed(5));

    setPoiFormData({
      ...INITIAL_POI_FORM,
      categoryId: firstCat?.id || 0,
      poiType: initialPoiType,
      latitude: initLat,
      longitude: initLng,
      audioTitle: 'Thuyết minh Quận 4',
      pinEmoji: firstCat?.iconUrl || '📍',
    });
    setPoiImageFiles([]);
    setPoiAudioFile(null);
    setShowPoiModal(true);
  };

  const openEditPoiModal = async (poi: AdminPoiRow) => {
    setEditingPoi(poi);
    let desc = '';
    let emoji = '📍';
    let color = '#ea580c';
    let catId = poi.categoryId || categoriesList[0]?.id || 0;

    const matchedCat = categoriesList.find(
      (c) =>
        c.id === poi.categoryId ||
        c.name.toLowerCase() === poi.categoryName?.toLowerCase() ||
        poi.categoryName?.includes(c.name)
    );
    if (matchedCat) {
      catId = matchedCat.id;
      if (matchedCat.iconUrl) emoji = matchedCat.iconUrl;
    }

    try {
      const localPins = JSON.parse(
        localStorage.getItem('smart_tourism_poi_pins') || '{}'
      ) as Record<number, { emoji?: string; color?: string }>;
      if (localPins[poi.id]) {
        if (localPins[poi.id].emoji) emoji = localPins[poi.id].emoji!;
        if (localPins[poi.id].color) color = localPins[poi.id].color!;
      }
    } catch {
      // Ignore malformed localStorage entry
    }

    try {
      const detail = await fetchPoiDetail(poi.id);
      if (detail && detail.description) {
        desc = detail.description;
        const pinMatch = desc.match(/<!--pin:({.*?})-->/);
        if (pinMatch) {
          try {
            const parsed = JSON.parse(pinMatch[1]) as { emoji?: string; color?: string };
            if (parsed.emoji) emoji = parsed.emoji;
            if (parsed.color) color = parsed.color;
          } catch {
            // Ignore malformed pin comment
          }
        }
        desc = desc.replace(/<!--pin:.*?-->/g, '').trim();
      }
    } catch {
      desc = poi.description || '';
    }

    setPoiFormData({
      name: poi.name,
      slug: poi.slug,
      description: desc,
      address: poi.address,
      district: poi.district || 'Quận 4',
      ward: poi.ward || 'Phường 4',
      phone: poi.phone || '0901234567',
      openingHours: poi.openingHours || '15:00 - 23:00',
      priceRangeMin: poi.priceRangeMin || 30000,
      priceRangeMax: poi.priceRangeMax || 150000,
      categoryId: poi.categoryId || catId,
      poiType: poi.poiType || poiTypesList[0]?.code || '',
      latitude: poi.latitude || 10.7612,
      longitude: poi.longitude || 106.7025,
      audioScript: '',
      audioTitle: '',
      pinEmoji: emoji,
      pinColor: color,
    });
    setPoiImageFiles([]);
    setPoiAudioFile(null);
    setShowPoiModal(true);
  };

  const broadcastPoiUpdate = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('smart_tourism_poi_last_updated', Date.now().toString());
      window.dispatchEvent(new Event(APP_EVENTS.poiUpdated));
    }
  };

  const handleSavePoi = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleanDesc = (poiFormData.description || '').replace(/<!--pin:.*?-->/g, '').trim();
      const fullDesc = `${cleanDesc}\n<!--pin:{"emoji":"${poiFormData.pinEmoji}","color":"${poiFormData.pinColor}"}-->`;

      let validCatId = poiFormData.categoryId;
      if (!validCatId || Number(validCatId) <= 0) {
        if (categoriesList.length > 0) {
          validCatId = categoriesList[0].id;
        }
      }

      const formData = new FormData();
      formData.append('name', poiFormData.name);
      formData.append('slug', poiFormData.slug || poiFormData.name.toLowerCase().replace(/\s+/g, '-'));
      formData.append('description', fullDesc);
      formData.append('address', poiFormData.address);
      formData.append('district', poiFormData.district || 'Quận 4');
      formData.append('ward', poiFormData.ward || 'Phường 4');
      if (poiFormData.phone && poiFormData.phone.trim()) {
        formData.append('phone', poiFormData.phone.trim());
      }
      formData.append('openingHours', poiFormData.openingHours || '15:00 - 23:00');
      formData.append('priceRangeMin', (poiFormData.priceRangeMin || 0).toString());
      formData.append('priceRangeMax', (poiFormData.priceRangeMax || 0).toString());
      if (validCatId && Number(validCatId) > 0) {
        formData.append('categoryId', validCatId.toString());
      }
      formData.append('poiType', poiFormData.poiType || 'FOOD');
      formData.append('latitude', poiFormData.latitude.toString());
      formData.append('longitude', poiFormData.longitude.toString());
      formData.append('audioScript', poiFormData.audioScript || '');
      formData.append('audioTitle', poiFormData.audioTitle || '');

      if (poiFormData.thumbnailUrl && poiFormData.thumbnailUrl.trim()) {
        formData.append('thumbnailUrl', poiFormData.thumbnailUrl.trim());
      }

      if (poiImageFiles.length > 0) {
        poiImageFiles.forEach((file) => {
          formData.append('images', file);
        });
      }
      if (poiAudioFile) formData.append('audio', poiAudioFile);

      let savedId: number | null = null;
      if (editingPoi) {
        await adminUpdatePoi(editingPoi.id, {
          ...poiFormData,
          phone: poiFormData.phone?.trim() || null,
          categoryId: validCatId && Number(validCatId) > 0 ? Number(validCatId) : null,
          description: fullDesc,
        });
        savedId = editingPoi.id;
        if (poiImageFiles.length > 0) {
          try {
            await adminUploadPoiImages(editingPoi.id, poiImageFiles);
          } catch (uploadErr: unknown) {
            console.warn('Lỗi tải ảnh khi sửa POI:', getErrorMessage(uploadErr));
          }
        }
        showNotification('success', `Đã cập nhật quán: ${poiFormData.name}`);
      } else {
        const res = await adminCreatePoi(formData);
        savedId = res?.id || null;
        showNotification('success', `Đã tạo quán mới: ${poiFormData.name}`);
      }

      if (savedId) {
        try {
          const localPins = JSON.parse(
            localStorage.getItem('smart_tourism_poi_pins') || '{}'
          ) as Record<number, { emoji: string; color: string }>;
          localPins[savedId] = { emoji: poiFormData.pinEmoji, color: poiFormData.pinColor };
          localStorage.setItem('smart_tourism_poi_pins', JSON.stringify(localPins));
        } catch {
          // Ignore localStorage quota failure
        }
      }

      setShowPoiModal(false);
      setEditingPoi(null);
      await refreshPois();
      broadcastPoiUpdate();
    } catch (err: unknown) {
      showNotification('error', `Lỗi lưu POI: ${getErrorMessage(err)}`);
    }
  };

  const handleDeletePoi = async (poiId: number, poiName: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa quán "${poiName}"?`)) return;
    try {
      await adminDeletePoi(poiId);
      showNotification('success', `Đã xóa quán "${poiName}"`);
      setPois((prev) => prev.filter((p) => p.id !== poiId));
      broadcastPoiUpdate();
    } catch (err: unknown) {
      showNotification('error', `Lỗi xóa: ${getErrorMessage(err)}`);
    }
  };

  const handleCreateDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoiId) return;
    try {
      await adminCreateDish(selectedPoiId, dishFormData);
      showNotification('success', `Đã thêm món "${dishFormData.name}" vào thực đơn!`);
      setShowDishModal(false);
      const updatedMenu = await fetchPoiMenu(selectedPoiId);
      setSelectedPoiMenu(updatedMenu);
    } catch (err: unknown) {
      showNotification('error', `Lỗi thêm món: ${getErrorMessage(err)}`);
    }
  };

  const handleDeleteDish = async (dishId: number, dishName: string) => {
    if (!confirm(`Xóa món "${dishName}"?`)) return;
    try {
      await adminDeleteDish(dishId);
      showNotification('success', `Đã xóa món ${dishName}`);
      if (selectedPoiId) {
        const updated = await fetchPoiMenu(selectedPoiId);
        setSelectedPoiMenu(updated);
      }
    } catch (err: unknown) {
      showNotification('error', `Lỗi xóa món: ${getErrorMessage(err)}`);
    }
  };

  const openCreateTourModal = () => {
    const firstPoi = pois[0];
    const secondPoi = pois[1] || firstPoi;
    setTourFormData({
      name: '',
      description: '',
      theme: 'FOOD',
      thumbnailUrl: firstPoi?.thumbnailUrl || '',
      isPublic: true,
      creatorName: 'Ban Quản Trị Smart Tourism',
      stops: [
        {
          poiId: firstPoi?.id || 1,
          stopOrder: 1,
          estimatedDurationMinutes: 45,
          recommendedDishOrActivity: 'Thưởng thức ẩm thực đặc sắc',
          note: 'Trạm dừng đầu tiên',
        },
        {
          poiId: secondPoi?.id || firstPoi?.id || 1,
          stopOrder: 2,
          estimatedDurationMinutes: 30,
          recommendedDishOrActivity: 'Tham quan & check-in',
          note: 'Trạm dừng tiếp theo',
        },
      ],
    });
    setShowTourModal(true);
  };

  const handleAddTourStop = () => {
    const nextOrder = tourFormData.stops.length + 1;
    const availablePoi =
      pois.find((p) => !tourFormData.stops.some((s) => s.poiId === p.id)) || pois[0];
    setTourFormData((prev) => ({
      ...prev,
      stops: [
        ...prev.stops,
        {
          poiId: availablePoi?.id || 1,
          stopOrder: nextOrder,
          estimatedDurationMinutes: 30,
          recommendedDishOrActivity: 'Tham quan & thưởng thức',
          note: '',
        },
      ],
    }));
  };

  const handleRemoveTourStop = (index: number) => {
    if (tourFormData.stops.length <= 1) {
      showNotification('error', 'Tour phải có ít nhất 1 điểm dừng!');
      return;
    }
    const updated = tourFormData.stops
      .filter((_, i) => i !== index)
      .map((s, idx) => ({ ...s, stopOrder: idx + 1 }));
    setTourFormData((prev) => ({ ...prev, stops: updated }));
  };

  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tourFormData.name.trim()) {
      showNotification('error', 'Vui lòng nhập tên tuyến tour!');
      return;
    }
    if (tourFormData.stops.length === 0) {
      showNotification('error', 'Vui lòng thêm ít nhất 1 điểm dừng cho tour!');
      return;
    }

    setTourSubmitting(true);
    try {
      await createTour(tourFormData);
      showNotification('success', `Đã tạo tuyến tour "${tourFormData.name}" thành công!`);
      setShowTourModal(false);
      const updatedTours = await fetchTours();
      setTours(updatedTours);
    } catch (err: unknown) {
      showNotification('error', `Lỗi tạo tour: ${getErrorMessage(err)}`);
    } finally {
      setTourSubmitting(false);
    }
  };

  const handleDeleteTour = async (tourId: number, tourName: string) => {
    if (
      !confirm(
        `Bạn có chắc muốn xóa tuyến tour "${tourName}"?\nThao tác này sẽ xóa vĩnh viễn tour và các trạm dừng liên quan.`
      )
    ) {
      return;
    }
    try {
      await deleteTour(tourId);
      showNotification('success', `Đã xóa tuyến tour "${tourName}"!`);
      const updatedTours = await fetchTours();
      setTours(updatedTours);
    } catch (err: unknown) {
      showNotification('error', `Lỗi xóa tour: ${getErrorMessage(err)}`);
    }
  };

  const handleViewTourDetail = async (tourId: number) => {
    setLoadingDetailTourId(tourId);
    try {
      const detail = await fetchTourDetail(tourId);
      setActiveDetailTour(detail);
    } catch (err: unknown) {
      showNotification('error', `Lỗi tải chi tiết tour: ${getErrorMessage(err)}`);
    } finally {
      setLoadingDetailTourId(null);
    }
  };

  const filteredPois = useMemo(() => {
    if (!globalSearch.trim()) return pois;
    const q = globalSearch.toLowerCase();
    return pois.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.categoryName?.toLowerCase().includes(q)
    );
  }, [pois, globalSearch]);

  const currentDishes = useMemo<AdminDishItem[]>(() => {
    if (!selectedPoiMenu || !selectedPoiMenu.categories) return [];
    return selectedPoiMenu.categories.flatMap((c) =>
      c.dishes.map((d) => ({ ...d, categoryName: c.categoryName }))
    );
  }, [selectedPoiMenu]);

  const audioStats = dashboardData?.audioStats || {
    totalListens: 0,
    avgListenSeconds: 0,
    autoTriggeredListens: 0,
    activeAudios: 0,
  };
  const dwellStats = dashboardData?.dwellStats || {
    totalDwellMinutes: 0,
    avgDwellMinutes: 0,
    totalDwellEvents: 0,
  };
  const topHotspots = dashboardData?.topHotspots || [];
  const systemOverview = dashboardData?.systemOverview || {
    totalPois: pois.length,
    totalTours: tours.length,
    totalDishes: currentDishes.length,
    totalCheckins: 0,
    totalReviews: 0,
  };

  return {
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
  };
}
