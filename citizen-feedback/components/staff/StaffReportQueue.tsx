"use client";

import { Filter, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

import { LoadingState } from "@/components/ui/LoadingState";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import {
  REPORT_PRIORITIES,
  REPORT_PRIORITY_META,
  REPORT_STATUSES,
  REPORT_STATUS_META,
} from "@/lib/report-status";
import { REPORT_CATEGORIES, REPORT_CATEGORY_META } from "@/lib/report-catalog";
import type { AppStore } from "@/lib/types/domain";
import type {
  ReportCategory,
  ReportPriority,
  ReportRecord,
  ReportStatus,
} from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";
import { daysUntil, isOverdue } from "@/lib/workflow";

import { StaffReportTable } from "./StaffReportTable";

type SortKey = "updated" | "newest" | "due" | "priority";
type DueFilter = "all" | "overdue" | "soon";

const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: "updated", label: "Cập nhật gần nhất" },
  { value: "newest", label: "Mới gửi trước" },
  { value: "due", label: "Hạn xử lý gần nhất" },
  { value: "priority", label: "Ưu tiên cao trước" },
];

const selectClasses =
  "h-10 w-full rounded-control border border-outline/35 bg-surface px-2.5 text-label text-on-surface transition-colors hover:border-outline/55 focus:border-primary focus:outline-none";

export interface StaffReportQueueProps {
  store: AppStore;
  loading: boolean;
  reports: ReportRecord[];
  pageSize: number;
  lockedStatus?: ReportStatus;
  defaultSort?: SortKey;
  emptyTitle?: string;
  emptyDescription?: string;
  showReporter?: boolean;
  showUnitFilter?: boolean;
}

export function StaffReportQueue({
  store,
  loading,
  reports,
  pageSize,
  lockedStatus,
  defaultSort = "updated",
  emptyTitle,
  emptyDescription,
  showReporter = true,
  showUnitFilter = true,
}: StaffReportQueueProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReportStatus | "all">(
    lockedStatus ?? "all",
  );
  const [category, setCategory] = useState<ReportCategory | "all">("all");
  const [priority, setPriority] = useState<ReportPriority | "all">("all");
  const [unit, setUnit] = useState<string>("all");
  const [due, setDue] = useState<DueFilter>("all");
  const [sort, setSort] = useState<SortKey>(defaultSort);
  const [page, setPage] = useState(1);

  const effectiveStatus = lockedStatus ?? status;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return reports
      .filter((report) => !needle ||
        report.code.toLowerCase().includes(needle) ||
        report.title.toLowerCase().includes(needle) ||
        report.description.toLowerCase().includes(needle) ||
        report.reporter.fullName.toLowerCase().includes(needle))
      .filter(
        (report) =>
          effectiveStatus === "all" || report.status === effectiveStatus,
      )
      .filter(
        (report) => category === "all" || report.category === category,
      )
      .filter(
        (report) => priority === "all" || report.priority === priority,
      )
      .filter(
        (report) =>
          unit === "all" ||
          (unit === "unassigned"
            ? !report.assignedUnitId
            : report.assignedUnitId === unit),
      )
      .filter((report) => {
        if (due === "all") return true;
        if (due === "overdue") return isOverdue(report);
        return (
          !isOverdue(report) &&
          report.dueAt !== undefined &&
          daysUntil(report.dueAt) <= 2 &&
          report.status !== "completed" &&
          report.status !== "rejected"
        );
      })
      .sort((a, b) => {
        if (sort === "priority") {
          const diff =
            REPORT_PRIORITY_META[b.priority].order -
            REPORT_PRIORITY_META[a.priority].order;
          if (diff !== 0) return diff;
        }
        if (sort === "due") {
          const aDue = a.dueAt ? new Date(a.dueAt).getTime() : Infinity;
          const bDue = b.dueAt ? new Date(b.dueAt).getTime() : Infinity;
          return aDue - bDue;
        }
        if (sort === "newest") {
          return (
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime()
          );
        }
        return (
          new Date(b.statusUpdatedAt).getTime() -
          new Date(a.statusUpdatedAt).getTime()
        );
      });
  }, [
    reports,
    query,
    effectiveStatus,
    category,
    priority,
    unit,
    due,
    sort,
  ]);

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

  function applyCategory(value: ReportCategory | "all") {
    setCategory(value);
    setPage(1);
  }

  function applyPriority(value: ReportPriority | "all") {
    setPriority(value);
    setPage(1);
  }

  function applyUnit(value: string) {
    setUnit(value);
    setPage(1);
  }

  function applyDue(value: DueFilter) {
    setDue(value);
    setPage(1);
  }

  function applySort(value: SortKey) {
    setSort(value);
    setPage(1);
  }

  if (loading) {
    return <LoadingState label="Đang tải danh sách báo cáo" />;
  }

  const hasFilters =
    query !== "" ||
    (!lockedStatus && status !== "all") ||
    category !== "all" ||
    priority !== "all" ||
    unit !== "all" ||
    due !== "all";

  return (
    <div className="space-y-4">
      <div className="rounded-card border border-outline/20 bg-surface p-3.5">
        <SearchInput
          value={query}
          onChange={applyQuery}
          placeholder="Tìm theo mã, tiêu đề, nội dung hoặc người gửi"
          label="Tìm báo cáo"
        />

        <div className="mt-2.5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {!lockedStatus && (
            <label className="block">
              <span className="mb-1 block text-caption text-on-surface/50">
                Trạng thái
              </span>
              <select
                value={status}
                onChange={(event) =>
                  applyStatus(event.target.value as ReportStatus | "all")
                }
                className={selectClasses}
              >
                <option value="all">Tất cả trạng thái</option>
                {REPORT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {REPORT_STATUS_META[item].label}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block">
            <span className="mb-1 block text-caption text-on-surface/50">
              Danh mục
            </span>
            <select
              value={category}
              onChange={(event) =>
                applyCategory(event.target.value as ReportCategory | "all")
              }
              className={selectClasses}
            >
              <option value="all">Tất cả danh mục</option>
              {REPORT_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {REPORT_CATEGORY_META[item].label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-caption text-on-surface/50">
              Ưu tiên
            </span>
            <select
              value={priority}
              onChange={(event) =>
                applyPriority(event.target.value as ReportPriority | "all")
              }
              className={selectClasses}
            >
              <option value="all">Tất cả mức ưu tiên</option>
              {REPORT_PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {REPORT_PRIORITY_META[item].label}
                </option>
              ))}
            </select>
          </label>

          {showUnitFilter && (
            <label className="block">
              <span className="mb-1 block text-caption text-on-surface/50">
                Đơn vị xử lý
              </span>
              <select
                value={unit}
                onChange={(event) => applyUnit(event.target.value)}
                className={selectClasses}
              >
                <option value="all">Tất cả đơn vị</option>
                <option value="unassigned">Chưa phân công</option>
                {store.units.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.shortName}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Filter
            aria-hidden
            strokeWidth={1.5}
            className="size-4 shrink-0 text-on-surface/40"
          />
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { value: "all", label: "Mọi thời hạn" },
                { value: "soon", label: "Sắp đến hạn" },
                { value: "overdue", label: "Quá hạn" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => applyDue(item.value)}
                aria-pressed={due === item.value}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-caption transition-colors",
                  due === item.value
                    ? "border-primary bg-primary-container font-semibold text-primary"
                    : "border-outline/25 bg-surface text-on-surface/60 hover:border-primary/35",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <label className="ml-auto flex items-center gap-2">
            <span className="text-caption text-on-surface/50">Sắp xếp</span>
            <select
              value={sort}
              onChange={(event) => applySort(event.target.value as SortKey)}
              className="h-9 rounded-control border border-outline/30 bg-surface px-2 text-label text-on-surface focus:border-primary focus:outline-none"
            >
              {SORTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-outline/12 pt-2.5">
          <p className="text-caption text-on-surface/50">
            {filtered.length} báo cáo
            {effectiveStatus !== "all" &&
              ` · ${REPORT_STATUS_META[effectiveStatus].label.toLowerCase()}`}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                if (!lockedStatus) setStatus("all");
                setCategory("all");
                setPriority("all");
                setUnit("all");
                setDue("all");
                setSort(defaultSort);
                setPage(1);
              }}
              className="inline-flex items-center gap-1 text-caption font-medium text-primary hover:underline"
            >
              <RotateCcw aria-hidden strokeWidth={1.6} className="size-3.5" />
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      <StaffReportTable
        store={store}
        reports={visible}
        showReporter={showReporter}
        emptyTitle={hasFilters ? "Không có kết quả" : emptyTitle}
        emptyDescription={
          hasFilters
            ? "Thử xóa bộ lọc hoặc tìm bằng từ khóa khác."
            : emptyDescription
        }
      />

      <Pagination
        page={safePage}
        pageCount={pageCount}
        total={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
