# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 명령어

```bash
npm run dev      # 개발 서버 실행
npm run build    # 프로덕션 빌드
npm run lint     # ESLint 실행 (v9 flat config: eslint.config.mjs)
```

테스트 러너 미구성 — Jest/Vitest/Playwright 없음.

## 아키텍처

**Next.js 16.2.4 App Router** 기반 대시보드 스타터킷. `src/` 없이 프로젝트 루트에서 `@/*` path alias 사용.

```
app/
  (auth)/            # 인증 라우트 그룹 (중앙 정렬 레이아웃)
    login/
      page.tsx       # 로그인 페이지
      _components/   # 페이지 전용 컴포넌트 (LoginForm)
    layout.tsx       # 인증 레이아웃 (중앙 정렬 background)
  (main)/            # 메인 앱 라우트 그룹 (Header + Sidebar + Footer)
    page.tsx         # 홈/랜딩 페이지
    dashboard/
      page.tsx       # 대시보드 (StatCard + DataTable)
      layout.tsx     # pass-through 레이아웃
    docs/
      page.tsx       # 문서 페이지
    not-found.tsx    # 404 페이지
    layout.tsx       # 메인 레이아웃 (Header, Sidebar, Footer 조합)
  layout.tsx         # 루트 레이아웃 (html, body, 폰트)
components/
  layout/            # 구조적 셸 (Header, Sidebar, Footer, HamburgerButton, MobileMenu)
  common/            # 재사용 블록 (DataTable, StatCard, FormField, Loading, EmptyState, PageHeader, SearchBar)
  ui/                # shadcn/ui 프리미티브 (13개: alert, badge, breadcrumb, button, card, dialog, dropdown-menu, input, label, select, sonner, table, tabs)
hooks/               # usehooks-ts 래퍼 (useIsMobile, useIsTablet, useIsDesktop, useLocalStorage)
store/               # Zustand 전역 상태 (ui-store)
lib/                 # cn() 유틸리티 (@/lib/utils)
types/               # 공유 TypeScript 인터페이스 (@/types/index.ts)
```

**주의:** `components/layout/main-layout.tsx`는 존재하지만 사용되지 않음. `app/(main)/layout.tsx`에서 Header + Sidebar + Footer를 조합.

## 핵심 패턴

**Server / Client 경계:** 레이아웃 셸(`Header`, `Footer`)은 Server Component. Zustand 스토어나 브라우저 API를 사용하는 컴포넌트(`Sidebar`, `HamburgerButton`, `MobileMenu`)는 반드시 `'use client'` 선언.

**하이드레이션 안전 패턴:** Zustand 상태를 읽는 컴포넌트는 마운트 가드 패턴 사용:
```tsx
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return null
```

**스타일링:** 모든 조건부·조합 클래스는 `cn()` (`@/lib/utils`) 사용. 인라인 style 객체나 CSS 모듈 사용 금지.

**다형 엘리먼트:** `Button` 컴포넌트는 Radix `asChild` 패턴 지원. `<Button asChild><Link href="...">` 형태로 사용.

**타입:** 공유 prop 타입은 인라인 정의 대신 `/types/index.ts`에 정의. 예: `TableColumn<T>`, `NavItem`, `StatCard`, `SidebarItem`, `EmptyStateProps`, `Breakpoint`, `FormFieldError`, `PageHeaderProps`, `DataTableState`. `TableColumn<T>` 제네릭의 `render` 프로프으로 컬럼 레벨 커스텀 렌더링 가능.

**페이지 전용 컴포넌트:** 특정 페이지에서만 사용되는 컴포넌트는 해당 페이지 디렉토리 하위 `_components/` 폴더에 정의. 예: `app/(auth)/login/_components/login-form.tsx`.

**정적 데이터:** 네비게이션 아이템, 통계 카드, 테이블 데이터 등은 JSX 밖 모듈 최상단에 타입이 지정된 `const` 배열로 정의.

## 기술 스택 세부 사항

- **React v19.2.4** + **Next.js 16.2.4**: App Router, Geist 폰트 (`next/font/google`) 루트 레이아웃에 적용.
- **Tailwind CSS v4**: `tailwind.config.js` 없음 — CSS-first 설정 방식. `@import "tailwindcss"`, `@import "tw-animate-css"`, `@import "shadcn/tailwind.css"` (`globals.css`). `oklch()` 색공간으로 라이트/다크 테마. 다크모드는 미디어 쿼리가 아닌 `.dark` 클래스 기반. 사이드바 전용 CSS 변수 (`--sidebar`, `--sidebar-foreground` 등) 정의.
- **shadcn/ui**: style `radix-nova`, base color `neutral` (`components.json` 참조). CVA 기반 Button에 `data-slot`, `group/button` 셀렉터 사용. ui 컴포넌트 13개 제공.
- **Zustand v5**: `/store/ui-store.ts` — 사이드바 열림/접힘 상태 관리. `isSidebarOpen`, `isSidebarCollapsed`, `isMobileMenuOpen` 상태. `isSidebarCollapsed`만 `localStorage`에 영속 저장 (키: `'ui-store'`).
- **Sonner 토스트**: `components/ui/sonner.tsx` 존재하지만 루트 레이아웃에 `<Toaster>` 미마운트 — 사용 전 연결 필요.
- **폼**: React Hook Form v7 + Zod v4. `components/common/form-field.tsx`에 `Controller` 기반 래퍼 구현.
- **아이콘**: lucide-react v1.3.0. 네비게이션, 상태 표시 등에 사용.
- **유틸리티 훅**: usehooks-ts v3.1.1. `useIsMobile()`, `useIsTablet()`, `useIsDesktop()`, `useLocalStorage()` 래퍼 구현.

## 현재 미구현 항목

다음 항목들은 프로젝트 기반 구조는 준비되어 있으나, 실제 기능 구현은 미완료 상태입니다.

- **API Routes** (`app/api/`): 경로 없음. REST API 엔드포인트 필요 시 `app/api/[route]/route.ts` 구현.
- **Server Actions** (`'use server'`): 구현 없음. 폼 제출, 데이터 변경 시 필요.
- **Notion API 연동**: 패키지 없음. `@notionhq/client` 설치 및 환경변수 설정 필요.
- **실제 인증 로직**: `app/(auth)/login/_components/login-form.tsx`는 UI만 구현. NextAuth, Clerk, Auth0 등 인증 솔루션 또는 직접 구현 필요.
- **middleware.ts**: 경로 없음. 인증 보호, 리다이렉션, CORS 등 미들웨어 로직 필요 시 `middleware.ts` (루트) 구현.
- **error.tsx / global-error.tsx**: App Router의 에러 바운더리 미구현. 필요 시 `app/error.tsx`, `app/global-error.tsx` 구현.
- **loading.tsx** (Suspense): App Router의 자동 로딩 UI 미구현. `components/common/loading.tsx`의 `Loading`, `LoadingOverlay`, `LoadingPage` 컴포넌트를 직접 페이지에 삽입하거나, `loading.tsx` 파일 구현.
- **환경변수**: `.env.local` 파일 미존재. API 키, 토큰, URL 등이 필요한 경우 환경변수 파일 생성.
- **데이터 페칭**: 모든 데이터는 정적 하드코딩 상태. 실제 API 호출 필요 시 `fetch`, `axios`, TanStack Query 등 구현.
