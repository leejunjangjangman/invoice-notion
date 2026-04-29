import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '견적서 확인',
}

export default function SharePage() {
  return (
    <div className="min-h-screen">
      {/* TODO: 토큰 검증 후 QuotationDocument 렌더링 (F005, F011) */}
      {/* TODO: 무효 토큰 시 오류 페이지 리디렉션 */}
    </div>
  )
}
