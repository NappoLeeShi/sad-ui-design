import { FilePlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { CitizenReportList } from "@/components/citizen/CitizenReportList";
import { buttonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Tất cả phản ánh",
};

export default function AllReportsPage() {
  return (
    <>
      <PageHeader title="Tất cả phản ánh" backHref="/home" historyBack={false} />

      <main className="flex-1 px-5 py-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-section font-semibold text-on-surface">
              Lịch sử gửi phản ánh
            </h2>
            <p className="mt-1 text-label leading-5 text-on-surface/60">
              Tìm, lọc và theo dõi mọi báo cáo bạn đã gửi.
            </p>
          </div>
          <Link
            href="/feedback"
            className={buttonClasses({ size: "sm", className: "shrink-0" })}
          >
            <FilePlus aria-hidden strokeWidth={1.5} className="size-4" />
            Gửi mới
          </Link>
        </div>

        <CitizenReportList />
      </main>
    </>
  );
}
