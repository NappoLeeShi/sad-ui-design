import { ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { AppStore } from "@/lib/types/domain";
import type { ReportRecord } from "@/lib/types/report";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import { formatDateTime } from "@/lib/utils/format";
import { daysUntil, isOverdue } from "@/lib/workflow";

export function dueLabel(report: ReportRecord): string {
  if (!report.dueAt) return "Chưa đặt hạn";
  if (report.status === "completed" || report.status === "rejected") {
    return formatDateTime(report.statusUpdatedAt).split(" · ")[0];
  }
  const days = daysUntil(report.dueAt);
  if (isOverdue(report)) {
    return `Quá hạn ${Math.abs(days)} ngày`;
  }
  if (days <= 0) return "Hạn hôm nay";
  return `Còn ${days} ngày`;
}

function assigneeName(store: AppStore, report: ReportRecord): string {
  if (!report.assignedUnitId) return "Chưa phân công";
  return (
    store.units.find((unit) => unit.id === report.assignedUnitId)?.shortName ??
    "Chưa phân công"
  );
}

export interface StaffReportTableProps {
  store: AppStore;
  reports: ReportRecord[];
  showReporter?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

export function StaffReportTable({
  store,
  reports,
  showReporter = true,
  emptyTitle = "Không có báo cáo",
  emptyDescription = "Chưa có báo cáo nào khớp với bộ lọc hiện tại.",
  emptyAction,
}: StaffReportTableProps) {
  if (reports.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto rounded-card border border-outline/20 bg-surface md:block">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="border-b border-outline/20 bg-surface-variant/60 text-caption uppercase tracking-[0.08em] text-on-surface/50">
              <th scope="col" className="px-4 py-3 font-semibold">
                Báo cáo
              </th>
              {showReporter && (
                <th scope="col" className="px-4 py-3 font-semibold">
                  Người gửi
                </th>
              )}
              <th scope="col" className="px-4 py-3 font-semibold">
                Đơn vị xử lý
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Trạng thái
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Ưu tiên
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Thời hạn
              </th>
              <th scope="col" className="w-10 px-2 py-3">
                <span className="sr-only">Mở</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/12">
            {reports.map((report) => {
              const overdue = isOverdue(report);

              return (
                <tr
                  key={report.id}
                  className="transition-colors hover:bg-primary/3"
                >
                  <td className="max-w-[22rem] px-4 py-3.5">
                    <Link
                      href={`/workspace/${report.id}`}
                      className="group block min-w-0"
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-caption tabular-nums text-on-surface/50">
                          {report.code}
                        </span>
                        <span className="text-caption text-on-surface/40">·</span>
                        <span className="truncate text-caption text-primary">
                          {REPORT_CATEGORY_META[report.category].shortLabel}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-body font-medium text-on-surface group-hover:text-primary">
                        {report.title}
                      </span>
                    </Link>
                  </td>
                  {showReporter && (
                    <td className="px-4 py-3.5">
                      <p className="text-label font-medium text-on-surface">
                        {report.reporter.fullName}
                      </p>
                      <p className="mt-0.5 text-caption text-on-surface/50">
                        {report.reporter.phone ?? "—"}
                      </p>
                    </td>
                  )}
                  <td className="px-4 py-3.5 text-label text-on-surface/70">
                    {assigneeName(store, report)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={report.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <PriorityBadge priority={report.priority} />
                  </td>
                  <td className="px-4 py-3.5">
                    <p
                      className={
                        overdue
                          ? "text-label font-medium text-error"
                          : "text-label text-on-surface/65"
                      }
                    >
                      {dueLabel(report)}
                    </p>
                    <p className="mt-0.5 text-caption text-on-surface/45">
                      Cập nhật {formatDateTime(report.statusUpdatedAt)}
                    </p>
                  </td>
                  <td className="px-2 py-3.5">
                    <Link
                      href={`/workspace/${report.id}`}
                      aria-label={`Mở báo cáo ${report.code}`}
                      className="grid size-8 place-items-center rounded-full text-on-surface/40 transition-colors hover:bg-primary-container hover:text-primary"
                    >
                      <ChevronRight
                        aria-hidden
                        strokeWidth={1.6}
                        className="size-4"
                      />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="space-y-2.5 md:hidden">
        {reports.map((report) => (
          <li key={report.id}>
            <Link
              href={`/workspace/${report.id}`}
              className="block rounded-card border border-outline/25 bg-surface p-4 transition-colors hover:border-primary/35"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-caption text-on-surface/50">
                  {report.code}
                </span>
                <StatusBadge status={report.status} />
              </div>
              <p className="mt-1 text-caption text-primary">
                {REPORT_CATEGORY_META[report.category].label}
              </p>
              <p className="mt-0.5 text-body font-semibold leading-5 text-on-surface">
                {report.title}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <PriorityBadge priority={report.priority} />
                <span
                  className={
                    isOverdue(report)
                      ? "text-caption font-medium text-error"
                      : "text-caption text-on-surface/55"
                  }
                >
                  {dueLabel(report)}
                </span>
                <span className="text-caption text-on-surface/40">·</span>
                <span className="text-caption text-on-surface/55">
                  {assigneeName(store, report)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
