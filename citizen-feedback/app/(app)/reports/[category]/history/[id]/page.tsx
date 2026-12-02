import { FileText } from "lucide-react";
import { Suspense } from "react";

import { ReportDetailView } from "@/components/reports/ReportDetailView";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeader } from "@/components/ui/PageHeader";
import { getReportCategory, REPORT_CATEGORY_META } from "@/lib/report-catalog";

function ReportDetailContent({
  category,
  reportId,
}: {
  category: string;
  reportId: string;
}) {
  const categoryKey = getReportCategory(category);

  if (!categoryKey) {
    return (
      <div className="space-y-6">
        <PageHeader title="Chi tiết báo cáo" backHref="/feedback" />
        <EmptyState
          icon={FileText}
          title="Không tìm thấy báo cáo"
          description="Đường dẫn không thuộc danh mục phản ánh đang hoạt động."
        />
      </div>
    );
  }

  const meta = REPORT_CATEGORY_META[categoryKey];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chi tiết báo cáo"
        backHref={meta.historyPath}
        historyBack={false}
      />
      <ReportDetailView category={categoryKey} reportId={reportId} />
    </div>
  );
}

export default function ReportDetailPage({
  params,
}: PageProps<"/reports/[category]/history/[id]">) {
  return (
    <Suspense fallback={<LoadingState label="Đang mở báo cáo" />}>
      {params.then(({ category, id }) => (
        <ReportDetailContent category={category} reportId={id} />
      ))}
    </Suspense>
  );
}
