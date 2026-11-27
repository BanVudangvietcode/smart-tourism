# Project Memory — Saigon Whispers (`e:\smart-tourism`)

Bản đồ ngữ cảnh cố định cho workspace để nhảy thẳng tới đúng file/module khi làm việc trên các cuộc chat mới.

## 1. Tổng quan Repo

- **`frontend/`**: Next.js `16.3.5` (App Router), React `19.2.0`, TypeScript `strict`, Tailwind CSS v4, Leaflet / Mapbox GL, tổ chức theo **Feature-Based Architecture**. Path alias `@/* -> frontend/src/*`.
- **`backend/`**: Spring Boot `3.5.16` (Java `17`, `spring-boot-starter-jdbc`, PostgreSQL/PostGIS, Redis, JWT `jjwt`, SpringDoc OpenAPI), tổ chức theo **Package-by-Feature** dưới `backend/src/main/java/com/example/tourism/`. Tài nguyên audio & ảnh POI ở `backend/src/main/resources/{audio,images/pois}`. API gốc mount tại `/api/v1` (mặc định `http://localhost:8080`, proxy từ frontend qua `frontend/next.config.ts`).

---

## 2. Frontend Architecture & Quy tắc bắt buộc (`frontend/src/`)

Hướng phụ thuộc một chiều:
```text
src/app/         --> Chỉ routing mỏng (Server Component), render Shell từ features/
src/features/    --> Nghiệp vụ độc lập; giao tiếp giữa các feature CHỈ qua '@/features/<name>' (index.ts)
Shared Layers    --> components/, config/, hooks/, i18n/, lib/, providers/, types/ (cấm import lên features/ hoặc app/)
```

Luật được ép tự động trong `frontend/eslint.config.mjs`:
1. **Không deep-import** vào nội bộ feature khác (`@/features/*/*` bị chặn bởi `no-restricted-imports`).
2. **Không import ngược** từ `components`, `lib`, `hooks`, `providers`, `config`, `i18n` lên `features` hoặc `app`.
3. **Không gọi `process.env`** ngoài `frontend/src/config/env.ts` (`no-restricted-properties`).
4. **Không gọi `fetch` trực tiếp** trong `components/`, `hooks/`, `page.tsx`, `layout.tsx` (`no-restricted-globals`) — mọi request đi qua `apiClient` trong `frontend/src/lib/api-client.ts` và `features/<name>/api/`.
5. **App Router mỏng**: `page.tsx` và `layout.tsx` giữ ở Server Component (không `'use client'`, không business logic). File không chứa component đặt tên `kebab-case`, component UI giữ `PascalCase.tsx`.

---

## 3. Bản đồ File Frontend (`frontend/src/`)

### A. `app/` (Routes & Next API)
- `src/app/layout.tsx`: Root layout (`AppProviders` + `AuthProvider` + `LoginModal` + Google GSI script).
- `src/app/page.tsx`: Trang chủ `/` -> bọc `<MainAppShell />` trong `<Suspense>`.
- `src/app/admin/page.tsx`: Cổng CMS `/admin` -> render `<AdminDashboardShell />`.
- `src/app/(auth)/login/page.tsx`: Trang `/login` -> render `<LoginForm />`.
- `src/app/api/realtime/{ping,leave,visitors}/route.ts`: SSE stream & presence (`realtimeHub`) + forward `/api/v1/analytics/realtime/*`.

### B. Lớp dùng chung (`config/`, `lib/`, `providers/`, `hooks/`, `components/`, `i18n/`, `types/`)
- `src/config/env.ts`: Đọc env (`env`, `getBackendOrigin`, `getApiV1BaseUrl`).
- `src/config/routes.ts`: Hằng số đường dẫn `ROUTES` (`/`, `/login`, `/admin`, `/?tab=...`).
- `src/lib/api-client.ts`: `apiClient`, `apiRequest`, `ApiError`, `getStoredToken`, `getStoredLanguage` (tự gắn Bearer token `sw_token`/`auth_token`, `Accept-Language`, hỗ trợ JSON & `FormData`).
- `src/lib/constants.ts`: `D4_CENTER`, `STORAGE_KEYS`, `APP_EVENTS` (`poiUpdated`).
- `src/lib/utils.ts`: `getErrorMessage(error, fallback)`.
- `src/lib/realtime-hub.ts`: `realtimeHub` & `VisitorPayload` đếm visitor online qua Map + TTL 10s.
- `src/providers/`: `AppProviders` (`app-providers.tsx`), `LanguageProvider`, `useLanguage`, `SUPPORTED_LANGUAGES` (`language-provider.tsx`), export qua `index.ts`.
- `src/hooks/`: `useGeolocation` (`use-geolocation.ts`), `useIsClient` (`use-is-client.ts`), export qua `index.ts`.
- `src/components/ui/`: `Button.tsx` + `index.ts`.
- `src/components/common/`: `FormattedAiText.tsx`, `LanguageSelector.tsx`.
- `src/i18n/translations.ts`: Từ điển `translations` đa ngôn ngữ (`vi`, `en`, `zh`, `ja`, `ko`, `fr`).
- `src/types/google.d.ts`: Global types cho Google Identity Services.

### C. 8 Feature Modules (`src/features/`) — luôn import qua `@/features/<name>`

| Feature | Vai trò chính | Files trọng tâm |
| :--- | :--- | :--- |
| **`auth`** | Guest session, Google/Telegram OTP, Admin login, UserMenu, Presence | `api/auth-api.ts`, `hooks/{auth-context.tsx, use-google-auth.ts}`, `components/{LoginModal, LoginForm, UserMenu}.tsx`, `types.ts`, `index.ts` |
| **`pois`** | Tìm kiếm POI, Category, POI Type, Chi tiết quán, Menu, Review, Check-in, Audio MP3, Yêu thích | `api/pois-api.ts`, `hooks/{use-pois-catalog.ts, use-poi-detail.ts, use-favorites.ts}`, `components/{PlacesTab, PoiDetailModal, PoiBadgeModal, FavoritesModal}.tsx`, `components/tabs/{PoiInfoTab, PoiMenuTab, PoiReviewsTab, PoiAiTab}.tsx`, `types.ts`, `index.ts` |
| **`food`** | Khám phá & lọc quán ẩm thực Q4 | `hooks/use-food-catalog.ts`, `components/FoodTab.tsx`, `index.ts` |
| **`tours`** | Danh sách tour, chi tiết lộ trình, review tour, AI tạo tour, tạo tour thủ công | `api/tours-api.ts`, `hooks/use-tours.ts`, `components/{ToursTab, CustomTourModal, UserManualTourModal}.tsx`, `types.ts`, `index.ts` |
| **`ai`** | Hỏi đáp AI & gợi ý món theo ngân sách | `api/ai-api.ts`, `hooks/use-ai-assistant.ts`, `components/AiAssistantModal.tsx`, `types.ts`, `index.ts` |
| **`map`** | Bản đồ Leaflet, tự phát audio `<30m`, OSRM routing, Nominatim geocode, LocationPickerMap | `api/routing-api.ts`, `lib/map-icons.ts`, `components/{Map, LocationPickerMap}.tsx`, `types.ts`, `index.ts` |
| **`home`** | Trang chủ & Shell 5 tab (`home`, `places`, `map`, `food`, `tours`) | `hooks/use-home-data.ts`, `components/{HomePage, MainAppShell}.tsx`, `index.ts` |
| **`admin`** | CMS `/admin`: Dashboard KPI + SSE, POI/Category/PoiType/Dish/Tour/User CRUD, AI OCR menu, sinh audio đa ngôn ngữ, Redis cache | `api/admin-api.ts`, `hooks/use-admin-dashboard.ts`, `constants.ts`, `types.ts`, `index.ts`, `components/{AdminDashboardShell, AdminLoginGuard, AdminSidebar, AdminFooter, KpiCards, OcrScanner}.tsx`, `tables/{PoiTable, DishTable}.tsx`, `views/{AdminDashboardView, AdminPoisView, AdminMenuView, AdminToursView, AdminUsersView, AdminSettingsView}.tsx`, `modals/{AdminPoiModal, AdminAudioModal, AdminCategoryModal, AdminPoiTypeModal, AdminTourModal, AdminTourDetailModal, AdminDishModal, AdminMetricModal}.tsx` |

---

## 4. Bảng tra cứu nhanh ("Muốn sửa X -> mở Y")

- **Sửa logic Auth / Token / Đăng nhập**: `frontend/src/features/auth/hooks/auth-context.tsx` & `api/auth-api.ts`
- **Sửa cấu hình HTTP header / Token / Lỗi API chung**: `frontend/src/lib/api-client.ts`
- **Thêm/đổi Route hoặc Biến môi trường**: `frontend/src/config/routes.ts` & `env.ts`
- **Sửa Bản đồ / Tự phát thuyết minh / Chỉ đường**: `frontend/src/features/map/components/Map.tsx` & `api/routing-api.ts`
- **Sửa Trang chi tiết quán / Check-in / Audio player**: `frontend/src/features/pois/hooks/use-poi-detail.ts` & `components/PoiDetailModal.tsx`
- **Sửa Điều hướng tab chính của khách**: `frontend/src/features/home/components/MainAppShell.tsx`
- **Sửa Trang quản trị CMS / OCR / CRUD / Thống kê**: `frontend/src/features/admin/hooks/use-admin-dashboard.ts`, `api/admin-api.ts`, và view/modal tương ứng dưới `features/admin/components/`.

---

## 5. Bản đồ Backend (`backend/src/main/java/com/example/tourism/`)

Entry point: `TourismGuideApplication.java` | Config & DB: `src/main/resources/{application.properties, application-local.properties, schema.sql}` | Tests: `src/test/java/com/example/tourism/`.

| Package | Vai trò chính | Controllers / Services / Files trọng tâm |
| :--- | :--- | :--- |
| **`auth`** | Guest session, Google/Telegram OTP, Admin login, JWT Interceptor & `@CurrentUser` | `AuthController`, `AuthService`, `TelegramBotService`, `JwtAuthInterceptor`, `CurrentUserArgumentResolver`, `JwtUtils`, `@CurrentUser`/`@CurrentUserId` |
| **`user`** | Hồ sơ cá nhân & thiết bị khách | `UserController`, `UserService`, `UserRepository`, `GuestDeviceRepository`, `model/User` |
| **`poi`** | POI, Danh mục (`Category`), Phân loại (`PoiType`) | `PoiController`, `CategoryController`, `PoiTypeController`, `PoiService`, `CategoryService`, `PoiTypeService`, `*Repository` |
| **`dish`** | Thực đơn & món ăn theo POI | `DishController`, `DishService`, `DishRepository` |
| **`tour`** | Tuyến du lịch, tạo lộ trình AI, đánh giá tour | `TourController`, `TourService`, `TourRepository`, `TourReviewRepository` |
| **`community`** | Check-in, Huy hiệu (`Badge`), Đánh giá, Yêu thích | `CommunityController`, `CommunityService`, `BadgeRepository`, `CheckinRepository`, `FavoriteRepository`, `ReviewRepository` |
| **`audio`** | Stream MP3, metadata, TTS & sinh audio đa ngôn ngữ | `AudioController`, `AudioService`, `TtsService`, `AudioRepository` |
| **`ai`** | Trợ lý hỏi đáp AI & gợi ý món theo ngân sách (Gemini) | `AiController`, `AiService`, `GeminiClient`, `AiContextRepository` |
| **`analytics`** | Lượt nghe audio, dwell time, dashboard summary, heatmap | `AnalyticsController`, `AnalyticsService`, `AudioListenRepository`, `DwellRepository`, `model/{AudioListenLog, DwellLog}` |
| **`admin`** | CRUD POI/Menu/User/Cache cho CMS & AI OCR menu | `Admin{Poi,Menu,User,Cache}Controller`, `Admin{Poi,Menu,User,Cache}Service`, `Admin{Poi,Menu}Repository` |
| **`translation`** | Tự động dịch response theo `Accept-Language` & cache | `DynamicTranslationResponseAdvice`, `BatchTranslationService`, `TranslationCacheRepository` |
| **`health`** | Kiểm tra sức khỏe API & PostgreSQL | `HealthController`, `HealthService`, `HealthRepository` |
| **`config`** | Cấu hình Web/CORS, Redis, Swagger/OpenAPI, API Key | `WebMvcConfig`, `RedisConfig`, `OpenApiConfig`, `ApiKeyConfig` |
| **`common`** | Xử lý ngoại lệ tập trung & tiện ích i18n | `GlobalExceptionHandler`, `ResourceNotFoundException`, `I18nUtils` |

---

## 6. Lệnh kiểm tra Frontend & Backend

### Frontend (chạy tại `e:\smart-tourism\frontend`)
- `npm run typecheck`: Kiểm tra TypeScript strict (`tsc --noEmit`).
- `npm run lint`: Kiểm tra ESLint + toàn bộ quy tắc kiến trúc (`eslint .`).
- `.\node_modules\.bin\next build --webpack` (hoặc `npm run build` ngoài sandbox): Verify build production Next.js.
- Lưu ý: Dùng React `19` + `eslint-config-next` (`react-hooks/set-state-in-effect`, `react-hooks/purity`, `react-hooks/preserve-manual-memoization`), tránh gọi `setState` đồng bộ trực tiếp trong body của `useEffect`.

### Backend (chạy tại `e:\smart-tourism\backend`)
- `.\apache-maven-3.9.6\bin\mvn.cmd test` (hoặc `.\mvnw.cmd test` nếu dùng wrapper): Chạy bộ unit/controller test Spring Boot.
- `.\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run`: Chạy API server (port `8080`).
