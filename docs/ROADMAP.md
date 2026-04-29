# invoice-notion 개발 로드맵

> **목적**: 프리랜서·중소기업이 Notion에서 작성한 견적서를 클라이언트에게 웹 링크로 공유하고 PDF로 다운로드할 수 있게 한다.
>
> **기준일**: 2026-04-29 | **현재 상태**: 스타터킷 초기화 완료

---

## 진행 상태 범례

| 기호 | 상태 |
|------|------|
| ⬜ | 대기 |
| 🔄 | 진행 중 |
| ✅ | 완료 |

---

## Phase 1 — 기반 설정

> **목표**: 외부 서비스 연동에 필요한 패키지 설치, 환경변수 구성, 공통 클라이언트 초기화

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T001 | ⬜ | `@notionhq/client` 패키지 설치 |
| T002 | ⬜ | `next-auth@beta` (Auth.js v5) 패키지 설치 |
| T003 | ⬜ | `@vercel/kv` 패키지 설치 (공유 토큰 저장소) |
| T004 | ⬜ | `bcryptjs` + `@types/bcryptjs` 패키지 설치 (비밀번호 해시) |
| T005 | ⬜ | `.env.local` 파일 생성 및 환경변수 설정 (`NOTION_API_KEY`, `NOTION_DATABASE_ID`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `KV_URL`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `NEXT_PUBLIC_APP_URL`) |
| T006 | ⬜ | `lib/notion.ts` — Notion API 클라이언트 싱글턴 초기화 |
| T007 | ⬜ | `lib/kv.ts` — Vercel KV 클라이언트 래퍼 초기화 |
| T008 | ⬜ | `types/index.ts` 확장 — `Invoice`, `InvoiceItem`, `ShareToken` 공유 타입 정의 |

### 완료 기준

- `npm run build` 오류 없이 통과
- Notion API 클라이언트에서 DB 연결 확인 (테스트 쿼리 성공)

---

## Phase 2 — 관리자 인증 (F010)

> **목표**: 이메일/비밀번호 기반 관리자 로그인·로그아웃 및 세션 보호 구현

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T010 | ⬜ | `auth.ts` (루트) — Auth.js v5 Credentials Provider 설정 |
| T011 | ⬜ | `auth.config.ts` — 공개·보호 경로 정의 |
| T012 | ⬜ | `middleware.ts` (루트) — `/dashboard/**`, `/api/share` 보호, `/login`·`/share/[token]` 공개 허용 |
| T013 | ⬜ | `app/api/auth/[...nextauth]/route.ts` — Auth.js 라우트 핸들러 연결 |
| T014 | ⬜ | `app/(auth)/login/_components/login-form.tsx` — Server Action 기반 실제 로그인 로직 연결 (현재 UI만 존재) |
| T015 | ⬜ | 로그아웃 Server Action 구현 및 Header에 로그아웃 버튼 연결 |
| T016 | ⬜ | 미인가 접근 시 `/login` 리디렉션 동작 검증 |

### 완료 기준

- 올바른 자격증명으로 로그인 시 `/dashboard`로 이동
- 잘못된 자격증명 입력 시 인라인 오류 메시지 표시
- 로그아웃 후 `/login`으로 리디렉션
- 비로그인 상태에서 `/dashboard` 직접 접근 시 `/login`으로 리디렉션

---

## Phase 3 — Notion 견적서 목록 조회 (F001)

> **목표**: 대시보드 페이지를 Notion DB 실제 데이터로 교체

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T020 | ⬜ | `lib/notion.ts` — `getInvoices()` 함수 구현 (`databases.query()` 호출, `Invoice[]` 반환) |
| T021 | ⬜ | Notion DB 응답을 `Invoice` 타입으로 파싱하는 매퍼 함수 구현 (`title`, `client_name`, `client_email`, `issue_date`, `due_date`, `total_amount`, `currency`, `status`) |
| T022 | ⬜ | `app/(main)/dashboard/_components/QuotationTable.tsx` — 견적서 목록 테이블 컴포넌트 구현 (기존 `DataTable` 재사용) |
| T023 | ⬜ | `app/(main)/dashboard/page.tsx` — Server Component에서 `getInvoices()` 호출 후 `QuotationTable`에 전달 |
| T024 | ⬜ | `app/(main)/dashboard/loading.tsx` — 데이터 로딩 중 스켈레톤 UI |
| T025 | ⬜ | 빈 상태 UI — 견적서 없을 때 Notion 작성 안내 메시지 (기존 `EmptyState` 컴포넌트 재사용) |
| T026 | ⬜ | 새로고침 버튼 구현 (Notion DB 재조회 트리거) |

### 완료 기준

- Notion DB의 견적서 목록이 테이블로 정상 표시
- 행 클릭 시 `/quotes/[id]`로 이동
- 데이터 로딩 중 스켈레톤 표시
- Notion DB가 비어있을 때 빈 상태 UI 표시

---

## Phase 4 — 견적서 상세 조회 및 렌더링 (F002)

> **목표**: 개별 견적서 내용을 Notion 데이터 기반으로 렌더링하는 공유 컴포넌트 구현

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T030 | ⬜ | `lib/notion.ts` — `getInvoiceById(pageId)` 함수 구현 (`pages.retrieve()` + `blocks.children.list()`) |
| T031 | ⬜ | Notion 블록에서 견적 항목(`InvoiceItem[]`) 파싱 로직 구현 |
| T032 | ⬜ | `components/quotation/QuotationHeader.tsx` — 발행인·수신인 정보 섹션 |
| T033 | ⬜ | `components/quotation/QuotationItemTable.tsx` — 견적 항목 테이블 (항목명, 수량, 단가, 금액) |
| T034 | ⬜ | `components/quotation/QuotationFooter.tsx` — 합계, 메모, 서명란 |
| T035 | ⬜ | `components/quotation/QuotationDocument.tsx` — 위 3개 컴포넌트를 조합한 메인 견적서 렌더링 컴포넌트 |
| T036 | ⬜ | `app/(main)/quotes/[id]/page.tsx` — Server Component에서 `getInvoiceById()` 호출 후 `QuotationDocument` 렌더링 |
| T037 | ⬜ | `app/(main)/quotes/[id]/loading.tsx` — 견적서 로딩 스켈레톤 |
| T038 | ⬜ | A4 기준 인쇄 스타일 최적화 (`@media print` 미디어 쿼리) |

### 완료 기준

- 견적서 상세 페이지에서 Notion 데이터가 올바르게 렌더링
- 발행인·수신인·항목·합계·메모 모든 섹션 표시
- 모바일(375px)에서 레이아웃 깨짐 없음

---

## Phase 5 — 공유 링크 시스템 (F004, F011)

> **목표**: UUID 기반 공유 토큰 생성·저장·검증 시스템 구현

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T040 | ⬜ | `lib/kv.ts` — `createShareToken(notionPageId, createdBy)` 함수 구현 (UUID 생성, Vercel KV 저장, TTL 30일) |
| T041 | ⬜ | `lib/kv.ts` — `getShareToken(token)` 함수 구현 (KV 조회, 만료 검증) |
| T042 | ⬜ | `app/api/share/route.ts` — POST 핸들러: 관리자 세션 검증 → 토큰 생성 → `{ url }` 반환 |
| T043 | ⬜ | `app/(main)/quotes/[id]/_components/ShareButton.tsx` — "공유 링크 복사" 버튼 (API 호출 → 클립보드 복사 → Sonner toast 알림) |
| T044 | ⬜ | `app/layout.tsx` — Sonner `<Toaster>` 마운트 (현재 미연결 상태) |

### 완료 기준

- "공유 링크 복사" 버튼 클릭 시 유효한 URL이 클립보드에 복사
- 복사 성공 toast 알림 표시
- 생성된 토큰이 Vercel KV에 30일 TTL로 저장

---

## Phase 6 — 견적서 공개 뷰 (F005, F011)

> **목표**: 공유 토큰으로 접근하는 클라이언트 전용 공개 페이지 구현

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T050 | ⬜ | `app/share/[token]/page.tsx` — Server Component에서 토큰 검증 → Notion 데이터 조회 → `QuotationDocument` 렌더링 |
| T051 | ⬜ | 토큰 무효/만료 시 오류 페이지(`/error`)로 리디렉션 |
| T052 | ⬜ | `app/error/page.tsx` — 오류 유형별 안내 메시지 (링크 만료, 존재하지 않는 견적서, 서버 오류) + "홈으로 이동" 버튼 |
| T053 | ⬜ | 공개 뷰 전용 클린 레이아웃 (관리자 Header·Sidebar 미표시) |
| T054 | ⬜ | 발행인 브랜딩 표시 (회사명, 로고 등 Notion 데이터 기반) |

### 완료 기준

- 유효한 공유 URL 접근 시 로그인 없이 견적서 내용 표시
- 만료된 토큰 접근 시 오류 페이지로 리디렉션
- 존재하지 않는 토큰 접근 시 오류 페이지로 리디렉션
- 공개 뷰에 관리자 메뉴 미표시

---

## Phase 7 — PDF 다운로드 (F006)

> **목표**: 견적서 상세·공개 뷰 양쪽에서 PDF 다운로드 기능 구현

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T060 | ⬜ | PDF 생성 방식 결정 및 구현 (브라우저 Print API `window.print()` 우선 적용) |
| T061 | ⬜ | `app/(main)/quotes/[id]/_components/PdfDownloadButton.tsx` — 관리자 상세 페이지용 PDF 다운로드 버튼 |
| T062 | ⬜ | `app/share/[token]/_components/PdfDownloadButton.tsx` — 공개 뷰용 PDF 다운로드 버튼 |
| T063 | ⬜ | PDF 출력 전용 스타일 정의 (A4 용지 기준, 불필요한 UI 요소 숨김) |
| T064 | ⬜ | (선택) 서버 사이드 PDF 생성 필요 시 Puppeteer 또는 `@react-pdf/renderer` 도입 검토 |

### 완료 기준

- "PDF 다운로드" 버튼 클릭 시 A4 기준 PDF 파일 생성·저장
- 관리자 상세 페이지·공개 뷰 양쪽에서 동작
- PDF에 견적서 내용 전체 포함 (항목 테이블, 합계 등)

---

## Phase 8 — 견적서 삭제 (F003)

> **목표**: 견적서 아카이브(삭제) 기능 구현

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T070 | ⬜ | `lib/notion.ts` — `archiveInvoice(pageId)` 함수 구현 (`pages.update({ archived: true })`) |
| T071 | ⬜ | `app/(main)/quotes/[id]/_components/DeleteButton.tsx` — 삭제 버튼 + 확인 다이얼로그 (기존 `Dialog` 컴포넌트 재사용) |
| T072 | ⬜ | 삭제 Server Action 구현 → Notion 아카이브 → `/dashboard`로 리디렉션 |
| T073 | ⬜ | 삭제 성공 toast 알림 표시 |

### 완료 기준

- "삭제" 버튼 클릭 시 확인 다이얼로그 표시
- 확인 후 Notion DB에서 해당 페이지가 아카이브 처리
- 삭제 후 견적서 목록 페이지로 자동 이동

---

## Phase 9 — UI/UX 마감

> **목표**: 반응형 검증, 에러 바운더리, 로딩 상태, 접근성 등 품질 마감

### Tasks

| ID | 상태 | 설명 |
|----|------|------|
| T080 | ⬜ | 모바일(375px) 반응형 전체 페이지 검증 및 수정 |
| T081 | ⬜ | `app/error.tsx` — App Router 글로벌 에러 바운더리 구현 |
| T082 | ⬜ | `app/global-error.tsx` — 루트 레이아웃 에러 바운더리 구현 |
| T083 | ⬜ | Notion API 오류(rate limit, 네트워크) 처리 및 사용자 친화적 메시지 표시 |
| T084 | ⬜ | `npm run build` 최종 통과 확인 (TypeScript 오류 없음) |
| T085 | ⬜ | `npm run lint` 최종 통과 확인 (ESLint 오류 없음) |
| T086 | ⬜ | Vercel 배포 환경변수 설정 및 프로덕션 배포 확인 |

### 완료 기준

- 모바일(375px)에서 모든 페이지 레이아웃 정상
- `npm run build` 및 `npm run lint` 오류 없이 통과
- Vercel 프로덕션 배포 정상 동작

---

## MVP 완성 체크리스트

### 관리자 기능

- [ ] 로그인/로그아웃이 정상 동작하고, 미인가 접근 시 로그인 페이지로 리디렉션된다
- [ ] 견적서 목록 페이지에서 Notion DB의 견적서가 테이블로 표시된다
- [ ] 견적서 상세 페이지에서 Notion 페이지 데이터가 렌더링된다
- [ ] "공유 링크 복사" 버튼 클릭 시 유효한 공유 URL이 클립보드에 복사된다
- [ ] "PDF 다운로드" 버튼 클릭 시 견적서 PDF 파일이 생성·다운로드된다
- [ ] "삭제" 버튼 클릭 후 확인 시 Notion DB에서 해당 페이지가 삭제(아카이브)된다

### 클라이언트 기능

- [ ] 공유 URL 접근 시 로그인 없이 견적서 내용이 표시된다
- [ ] 만료되거나 존재하지 않는 토큰 접근 시 오류 페이지가 표시된다
- [ ] "PDF 다운로드" 버튼이 정상 동작한다

### 비기능 요구사항

- [ ] 모바일(375px)에서 견적서 내용이 깨지지 않고 표시된다
- [ ] Notion API 응답 지연 시 로딩 상태 UI가 표시된다
- [ ] TypeScript 타입 오류 없이 빌드(`npm run build`)가 성공한다
- [ ] ESLint 오류 없이 `npm run lint`가 통과한다

---

## Post-MVP — MVP 이후 기능

> MVP 완성 후 우선순위에 따라 순차 개발

| 기능 | 설명 |
|------|------|
| 클라이언트 서명 | 전자서명 기능 |
| 견적서 상태 추적 | accepted / rejected / pending 상태 관리 |
| 이메일 자동 발송 | 견적서 공유 링크 이메일 발송 자동화 |
| 공유 링크 만료일 설정 | 관리자가 TTL 직접 지정 |
| 견적서 통계 | 대시보드 집계 차트 (총 견적금액, 발송 건수 등) |
| 알림 시스템 | 클라이언트 견적서 열람 알림 |
| 프로필·설정 페이지 | 발행인 정보 관리 |
| 견적서 템플릿 관리 | Notion 템플릿 연동 |
| 다국어 지원 | 한국어·영어 전환 |
