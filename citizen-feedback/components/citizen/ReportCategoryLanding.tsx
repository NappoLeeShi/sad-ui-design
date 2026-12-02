"use client";

import {
  Building,
  ClipboardList,
  Construction,
  FilePlus,
  Lock,
} from "lucide-react";
import Link from "next/link";

import { HotlineAction } from "@/components/reports/HotlineAction";
import { buttonClasses } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { useSession } from "@/components/providers/SessionProvider";
import { reportsForUser } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import type { ReportCategory } from "@/lib/types/report";

const icons = {
  individual: Building,
  infrastructure: Construction,
} as const;

export function ReportCategoryLanding({ category }: { category: ReportCategory }) {
  const meta = REPORT_CATEGORY_META[category];
  const Icon = icons[category];
  const { user } = useSession();
  const { store } = useAppStore();
  const enabled = store
    ? store.settings.enabledCategories.includes(category)
    : true;
  const count = store
    ? reportsForUser(store, user).filter(
        (report) => report.category === category,
      ).length
    : 0;

  return (
    <>
      <PageHeader title={meta.shortLabel} backHref="/feedback" />

      <main className="flex-1 px-5 py-6">
        <span className="grid size-12 place-items-center rounded-full bg-primary-container text-primary">
          <Icon aria-hidden strokeWidth={1.5} className="size-6" />
        </span>
        <h2 className="mt-4 text-display font-semibold tracking-tight text-on-surface">
          {meta.label}
        </h2>
        <p className="mt-2 text-body leading-6 text-on-surface/65">
          {meta.description}
        </p>

        {!enabled && (
          <Notice tone="warning" className="mt-5" title="Danh mục đang tạm đóng">
            Quản trị hệ thống đã tạm đóng danh mục này. Bạn vẫn có thể xem lịch
            sử nhưng không thể gửi báo cáo mới.
          </Notice>
        )}

        <div className="mt-6 space-y-2.5">
          {enabled ? (
            <Link
              href={meta.newPath}
              className={buttonClasses({ size: "lg", fullWidth: true })}
            >
              <FilePlus aria-hidden strokeWidth={1.6} className="size-5" />
              Tạo yêu cầu mới
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className={buttonClasses({ size: "lg", fullWidth: true })}
            >
              <Lock aria-hidden strokeWidth={1.6} className="size-5" />
              Tạm đóng tiếp nhận
            </button>
          )}

          <Link
            href={meta.historyPath}
            className={buttonClasses({
              variant: "secondary",
              size: "lg",
              fullWidth: true,
            })}
          >
            <ClipboardList aria-hidden strokeWidth={1.6} className="size-5" />
            Lịch sử yêu cầu
            {count > 0 && (
              <span className="rounded-full bg-primary-container px-2 text-caption font-semibold text-primary tabular-nums">
                {count}
              </span>
            )}
          </Link>
        </div>

        <div className="mt-6 rounded-card border border-outline/20 bg-surface-variant/40 p-4">
          <p className="text-label font-semibold text-on-surface">
            Trước khi gửi
          </p>
          <ul className="mt-2 space-y-1.5 text-caption leading-5 text-on-surface/60">
            <li>• Mô tả ngắn gọn sự việc và thời điểm xảy ra.</li>
            <li>• Đính kèm tối đa 3 ảnh nếu có.</li>
            <li>• Kiểm tra thông tin liên hệ từ tài khoản định danh.</li>
            <li>• Lưu lại mã báo cáo sau khi gửi để tra cứu.</li>
          </ul>
        </div>

        <HotlineAction className="mt-6" />
      </main>
    </>
  );
}
