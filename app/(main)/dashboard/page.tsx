import type { Metadata } from 'next'
import { PageHeader } from '@/components/common/page-header'
import { EmptyState } from '@/components/common/empty-state'

export const metadata: Metadata = {
  title: '견적서 목록',
}

export default function DashboardPage() {
  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="견적서 목록"
        description="Notion에 연동된 견적서를 관리합니다"
      />

      {/* TODO: Notion DB 연동 견적서 목록 테이블 구현 (F001) */}
      <EmptyState
        title="견적서 없음"
        description="Notion 데이터베이스에서 견적서를 조회합니다."
      />
    </div>
  )
}
