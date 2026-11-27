# Saigon Whispers — Frontend (Feature-Based Architecture)

Giao diện web cho nền tảng du lịch & ẩm thực thông minh **Saigon Whispers** (Next.js App Router, React 19, TypeScript strict, Tailwind CSS v4).

## Cấu trúc thư mục

```text
src/
├── app/                     # Next.js App Router: routing, Server Components & API proxy mỏng
│   ├── (auth)/login/page.tsx
│   ├── admin/page.tsx
│   ├── api/realtime/        # SSE & presence endpoints
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── features/                # Nghiệp vụ độc lập theo domain
│   ├── admin/               # Dashboard quản trị, POI/Menu/Tour/User CRUD, AI OCR
│   ├── ai/                  # Trợ lý AI du lịch & gợi ý theo ngân sách
│   ├── auth/                # Đăng nhập Google, Telegram OTP, Admin, AuthContext
│   ├── food/                # Khám phá món ăn Quận 4
│   ├── home/                # Trang chủ & vỏ điều hướng chính (MainAppShell)
│   ├── map/                 # Bản đồ Leaflet/Mapbox, chỉ đường OSRM, LocationPickerMap
│   ├── pois/                # Danh sách địa điểm, chi tiết POI, đánh giá, check-in, yêu thích
│   └── tours/               # Danh sách tour, tạo tour tự động/thủ công
│       └── <feature>/
│           ├── api/         # Gọi API qua lib/api-client.ts
│           ├── components/  # UI của riêng feature ("use client" khi có tương tác)
│           ├── hooks/       # State & side-effects cho feature
│           ├── types.ts     # Type định nghĩa trong domain
│           └── index.ts     # Public API duy nhất của feature
├── components/
│   ├── common/              # Component dùng chung nhiều feature (FormattedAiText, LanguageSelector)
│   └── ui/                  # UI nguyên thủy thuần hiển thị (Button)
├── config/
│   ├── env.ts               # Đọc & chuẩn hóa biến môi trường tập trung
│   └── routes.ts            # Khai báo đường dẫn route
├── hooks/                   # Hook dùng chung (useGeolocation, useIsClient)
├── i18n/                    # Từ điển đa ngôn ngữ (translations.ts)
├── lib/                     # api-client.ts (fetch wrapper), constants.ts, utils.ts, realtime-hub.ts
├── providers/               # AppProviders & LanguageProvider
└── types/                   # Global ambient declarations (google.d.ts)
```

## Quy tắc phụ thuộc & kiến trúc

1. **App Router mỏng (`src/app/`)**:
   - `page.tsx` và `layout.tsx` là **Server Component** (không đặt `'use client'`, không gọi API trực tiếp, không chứa business logic).
   - `page.tsx` chỉ render shell component từ `@/features/*` (ví dụ `MainAppShell`, `AdminDashboardShell`, `LoginForm`).
2. **Hướng phụ thuộc một chiều**:
   - `app` -> `features`, `providers`, `config`
   - `features` -> `components`, `lib`, `hooks`, `providers`, `config`, `i18n`, và public barrel `@/features/<other>`
   - `components`, `lib`, `hooks`, `providers`, `config`, `i18n` **không** được import ngược lên `features` hoặc `app`.
3. **Đóng gói Feature (Feature Encapsulation)**:
   - Tuyệt đối không deep-import vào nội bộ feature khác (`@/features/pois/hooks/...`). Chỉ import qua file barrel `@/features/<feature-name>` (`index.ts`).
4. **Tập trung lớp mạng & biến môi trường**:
   - Mọi HTTP request đều đi qua `apiClient` trong `src/lib/api-client.ts` (tự động gắn Bearer JWT, `Accept-Language` và chuẩn hóa lỗi `ApiError`) thông qua `features/<name>/api/`. Không gọi `fetch` trực tiếp trong component, hook hay page.
   - Mọi biến `process.env.*` chỉ được đọc tại `src/config/env.ts`.

Các quy tắc trên được kiểm tra tự động bằng ESLint trong [`eslint.config.mjs`](./eslint.config.mjs) (`no-restricted-imports`, `no-restricted-properties`, `no-restricted-globals`).

## Scripts

Chạy từ thư mục `frontend/`:

```bash
npm run dev        # Khởi chạy Next.js dev server
npm run typecheck  # Kiểm tra TypeScript strict (tsc --noEmit)
npm run lint       # Kiểm tra ESLint & quy tắc kiến trúc
npm run build      # Build production bundle
```

## Cách thêm một feature mới

1. Tạo thư mục `src/features/<feature-name>/` với các phần cần thiết (`api/`, `hooks/`, `components/`, `types.ts`, `index.ts`).
2. Định nghĩa types trong `types.ts` và đặt toàn bộ lời gọi HTTP trong `api/<feature-name>-api.ts` dùng `apiClient` từ `@/lib/api-client`.
3. Tách state và side-effects vào custom hook trong `hooks/`, giữ component trong `components/` gọn và chỉ gắn `'use client'` ở các component có tương tác.
4. Export các component, hook, hàm API và type công khai qua `src/features/<feature-name>/index.ts`.
5. Tạo hoặc cập nhật route mỏng tại `src/app/<route>/page.tsx` để render component từ `@/features/<feature-name>`, sau đó chạy `npm run typecheck` và `npm run lint`.
