# Invoice Notion

Notion 데이터베이스에 입력한 견적서를 클라이언트가 웹으로 확인하고 PDF로 다운로드할 수 있는 견적서 관리 시스템입니다.

## 주요 기능

- **관리자 대시보드**: Notion 데이터베이스와 연동된 견적서 목록 및 상세 조회
- **공유 링크 생성**: UUID 기반 토큰으로 클라이언트 전용 공개 링크 생성
- **클라이언트 웹 뷰**: 로그인 없이 공유 링크만으로 견적서 확인
- **PDF 다운로드**: 브라우저 기반 PDF 저장 기능

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 15 (App Router) |
| UI 라이브러리 | React 19 |
| 언어 | TypeScript |
| 스타일링 | Tailwind CSS v4 |
| UI 컴포넌트 | shadcn/ui (radix-nova) |
| 상태 관리 | Zustand v5 |
| 폼 | React Hook Form v7 + Zod v4 |
| 데이터 소스 | Notion API (`@notionhq/client`) |
| 아이콘 | lucide-react |

## 시작하기

### 사전 준비

1. [Notion 통합 생성](https://www.notion.so/my-integrations)에서 API 키 발급
2. 견적서 Notion 데이터베이스에 통합 연결
3. 데이터베이스 ID 확인 (데이터베이스 URL의 32자리 hex 값)

### 환경변수 설정

프로젝트 루트에 `.env.local` 파일을 생성합니다:

```env
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxxxxx
NOTION_DATABASE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 확인할 수 있습니다.

### 빌드

```bash
npm run build
```

## 프로젝트 구조

```
app/
  (auth)/            # 관리자 로그인
  (main)/            # 메인 앱 (Header + Sidebar + Footer)
    dashboard/       # 견적서 목록
    quotes/[id]/     # 견적서 상세 (관리자)
  share/[token]/     # 견적서 공개 뷰 (인증 불필요)
  api/
    share/           # 공유 링크 생성 API
components/
  layout/            # 구조적 셸 컴포넌트
  common/            # 재사용 블록 컴포넌트
  ui/                # shadcn/ui 프리미티브
lib/
  notion.ts          # Notion API 클라이언트
  notion-helpers.ts  # 데이터 파싱 헬퍼
  share-token.ts     # 공유 토큰 생성/검증
docs/
  PRD.md             # 제품 요구사항 문서
```

## 문서

- [PRD (제품 요구사항 문서)](./docs/PRD.md)

## 라이선스

MIT
