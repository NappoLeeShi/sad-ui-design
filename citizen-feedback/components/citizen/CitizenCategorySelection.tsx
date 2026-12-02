"use client";

import {
  Building,
  ChevronRight,
  ClipboardList,
  Construction,
  FileSearch,
  Lock,
} from "lucide-react";
import Link from "next/link";

import { HotlineAction } from "@/components/reports/HotlineAction";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAppStore } from "@/lib/mock/use-app-store";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import type { ReportCategory } from "@/lib/types/report";

const icons = {
  individual: Building,
  infrastructure: Construction,
} as const;

export function CitizenCategorySelection() {
  const { store, loading } = useAppStore();
  const enabled =
    store?.settings.enabledCategories ??
    (["individual", "infrastructure"] as ReportCategory[]);

  return (
    <>
      <PageHeader title="Góp ý, phản ánh" backHref="/home" historyBack={false} />

      <main className="flex-1 px-5 py-6">
        <h2 className="text-display font-semibold tracking-tight text-on-surface">
          Chọn nội dung cần phản ánh
        </h2>
        <p className="mt-2 text-body leading-6 text-on-surface/60">
          Mỗi nhóm có biểu mẫu riêng để cán bộ tiếp nhận xử lý đúng chuyên môn.
        </p>

        <div className="mt-6 space-y-2.5">
          {(Object.keys(REPORT_CATEGORY_META) as ReportCategory[]).map(
            (category) => {
              const meta = REPORT_CATEGORY_META[category];
              const Icon = icons[category];
              const isEnabled = enabled.includes(category);

              if (!isEnabled) {
                return (
                  <div
                    key={category}
                    className="flex items-start gap-3 rounded-card border border-outline/15 bg-surface-variant/50 p-4"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-variant text-on-surface/35">
                      <Icon aria-hidden strokeWidth={1.5} className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-body font-semibold text-on-surface/45">
                        {meta.label}
                      </p>
                      <p className="mt-0.5 text-label leading-5 text-on-surface/40">
                        {meta.description}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-outline/25 px-2 py-0.5 text-caption text-on-surface/55">
                        <Lock aria-hidden strokeWidth={1.5} className="size-3" />
                        Tạm đóng
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={category}
                  href={meta.basePath}
                  className="flex items-start gap-3 rounded-card border border-outline/30 bg-surface p-4 transition-colors hover:border-primary/40 hover:bg-primary/3"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-container text-primary">
                    <Icon aria-hidden strokeWidth={1.5} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-body font-semibold text-on-surface">
                        {meta.label}
                      </span>
                      <ChevronRight
                        aria-hidden
                        strokeWidth={1.6}
                        className="size-4 shrink-0 text-on-surface/35"
                      />
                    </span>
                    <span className="mt-0.5 block text-label leading-5 text-on-surface/60">
                      {meta.description}
                    </span>
                    <span className="mt-2 block font-mono text-[0.6875rem] text-on-surface/40">
                      Mã bắt đầu bằng {meta.codePrefix}
                    </span>
                  </span>
                </Link>
              );
            },
          )}
        </div>

        {loading && (
          <p className="mt-3 text-caption text-on-surface/45">
            Đang đọc cấu hình danh mục…
          </p>
        )}

        <div className="mt-7 rounded-card border border-outline/25 bg-surface-variant/40 p-4">
          <p className="text-label font-semibold text-on-surface">
            Đã gửi phản ánh trước đây?
          </p>
          <p className="mt-1 text-caption leading-5 text-on-surface/55">
            Xem lại toàn bộ báo cáo hoặc tra cứu nhanh bằng mã.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href="/reports"
              className="flex items-center justify-center gap-2 rounded-control border border-outline/30 bg-surface px-3 py-2.5 text-label font-medium text-on-surface transition-colors hover:border-primary/40 hover:text-primary"
            >
              <ClipboardList aria-hidden strokeWidth={1.5} className="size-4" />
              Lịch sử
            </Link>
            <Link
              href="/lookup"
              className="flex items-center justify-center gap-2 rounded-control border border-outline/30 bg-surface px-3 py-2.5 text-label font-medium text-on-surface transition-colors hover:border-primary/40 hover:text-primary"
            >
              <FileSearch aria-hidden strokeWidth={1.5} className="size-4" />
              Tra cứu mã
            </Link>
          </div>
        </div>

        <HotlineAction className="mt-6" />
      </main>
    </>
  );
}
