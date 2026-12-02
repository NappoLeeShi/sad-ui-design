"use client";

import { ChevronRight, ClipboardList, FilePlus, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { reportsForUser } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import {
  REPORT_PRIORITY_META,
  REPORT_STATUSES,
  REPORT_STATUS_META,
} from "@/lib/report-status";
import type { ReportCategory, ReportStatus } from "@/lib/types/report";
import { formatDateTime } from "@/lib/utils/format";

type SortKey = "newest" | "oldest" | "priority";

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "newest", label: "Cập nhật mới nhất" },
  { value: "oldest", label: "Cũ nhất trước" },
  { value: "priority", label: "Ưu tiên cao trước" },
];

export interface CitizenReportListProps {
  category?: ReportCategory;
  emptyTitle?: string;
}

export function CitizenReportList({
  category,
  emptyTitle = "Chưa có báo cáo nào",
}: CitizenReportListProps) {
  const { user } = useSession();
  const { store, loading } = useAppStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReportStatus | "all">("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const pageSize = store?.settings.pageSize ?? 8;

  const filtered = useMemo(() => {
    if (!store) return [];
    const needle = query.trim().toLowerCase();

    return reportsForUser(store, user)
      .filter((report) => !category || report.category === category)
      .filter((report) => status === "all" || report.status === status)
      .filter((report) => {
        if (!needle) return true;
        return (
          report.code.toLowerCase().includes(needle) ||
          report.title.toLowerCase().includes(needle) ||
          report.description.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => {
        if (sort === "priority") {
          const diff =
            REPORT_PRIORITY_META[b.priority].order -
            REPORT_PRIORITY_META[a.priority].order;
          if (diff !== 0) return diff;
        }
        const diff =
          new Date(b.statusUpdatedAt).getTime() -
          new Date(a.statusUpdatedAt).getTime();
        return sort === "oldest" ? -diff : diff;
      });
  }, [store, user, category, status, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function applyQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function applyStatus(value: ReportStatus | "all") {
    setStatus(value);
    setPage(1);
  }

  function applySort(value: SortKey) {
    setSort(value);
    setPage(1);
  }

  if (loading) {
    return <LoadingState label="Đang tải lịch sử" />;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-card border border-outline/20 bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <SearchInput
              value={query}
              onChange={applyQuery}
              placeholder="Tìm theo mã, tiêu đề hoặc nội dung"
            />
          </div>
          <div className="flex items-center gap-2 lg:w-[24rem]">
            <SlidersHorizontal
              aria-hidden
              strokeWidth={1.5}
              className="size-4 shrink-0 text-on-surface/45"
            />
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
            <label className="sr-only" htmlFor="citizen-status-filter">
              Lọc theo trạng thái
            </label>
            <select
              id="citizen-status-filter"
              value={status}
              onChange={(event) =>
                applyStatus(event.target.value as ReportStatus | "all")
              }
              className="h-10 w-full rounded-control border border-outline/30 bg-surface px-2.5 text-label text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              {REPORT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {REPORT_STATUS_META[item].label}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="citizen-sort">
              Sắp xếp
            </label>
            <select
              id="citizen-sort"
              value={sort}
              onChange={(event) => applySort(event.target.value as SortKey)}
              className="h-10 w-full rounded-control border border-outline/30 bg-surface px-2.5 text-label text-on-surface focus:border-primary focus:outline-none"
            >
              {SORT_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        </div>
        <p className="mt-3 text-caption text-on-surface/50">
          {filtered.length} báo cáo
          {status !== "all" &&
            ` · ${REPORT_STATUS_META[status].label.toLowerCase()}`}
        </p>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={query || status !== "all" ? "Không có kết quả" : emptyTitle}
          description={
            query || status !== "all"
              ? "Thử xóa từ khóa hoặc chọn trạng thái khác."
              : "Các báo cáo bạn gửi sẽ xuất hiện tại đây cùng trạng thái xử lý."
          }
          action={
            <Link href="/feedback" className={buttonClasses()}>
              <FilePlus aria-hidden strokeWidth={1.6} className="size-4" />
              Gửi phản ánh mới
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((report) => (
            <Link
              key={report.id}
              href={`/reports/${report.category}/history/${report.id}`}
              className="group block rounded-card border border-outline/25 bg-surface p-4 transition-colors hover:border-primary/40 hover:bg-primary/3 focus-visible:outline-primary"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-caption font-medium tabular-nums text-on-surface/55">
                  {report.code}
                </span>
                <StatusBadge status={report.status} />
              </div>

              <p className="mt-1.5 text-caption font-medium text-primary">
                {REPORT_CATEGORY_META[report.category].label}
              </p>
              <h3 className="mt-1 text-body font-semibold leading-5 text-on-surface">
                {report.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-label leading-5 text-on-surface/60">
                {report.description}
              </p>

              <div className="mt-2.5 flex items-center justify-between gap-3">
                <span className="text-caption text-on-surface/55">
                  Cập nhật {formatDateTime(report.statusUpdatedAt)}
                </span>
                <ChevronRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-4 shrink-0 text-on-surface/35 transition-colors group-hover:text-primary"
                />
              </div>
            </Link>
          ))}

          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
