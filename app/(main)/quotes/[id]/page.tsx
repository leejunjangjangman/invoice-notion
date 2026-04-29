import type { Metadata } from 'next'
import { PageHeader } from '@/components/common/page-header'

export const metadata: Metadata = {
  title: '견적서 상세',
}

export default function QuotePage() {
  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="견적서 상세"
        description="견적서 내용을 확인하고 공유하거나 다운로드하세요"
      />
      {/* TODO: QuotationDocument, ShareButton, PdfDownloadButton, DeleteButton (F002, F003, F004, F006) */}
    </div>
  )
}
