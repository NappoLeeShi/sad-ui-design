import type { Metadata } from "next";

import { ReportLookup } from "@/components/citizen/ReportLookup";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Tra cứu báo cáo",
};

export default function LookupPage() {
  return (
    <>
      <PageHeader title="Tra cứu báo cáo" backHref="/home" historyBack={false} />

      <main className="flex-1 px-5 py-6">
        <h2 className="text-display font-semibold tracking-tight text-on-surface">
          Kiểm tra tiến độ
        </h2>
        <p className="mt-2 text-body leading-6 text-on-surface/60">
          Nhập mã báo cáo đã nhận sau khi gửi để xem trạng thái và kết quả xử lý.
        </p>

        <div className="mt-5">
          <ReportLookup />
        </div>
      </main>
    </>
  );
}
