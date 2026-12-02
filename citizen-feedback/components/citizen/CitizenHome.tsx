"use client";

import {
  ArrowRight,
  Bell,
  Building,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Construction,
  FilePlus,
  FileSearch,
  Inbox,
  MessageSquareText,
  Search,
} from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/layout/Brand";
import { HotlineAction } from "@/components/reports/HotlineAction";
import { buttonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useSession } from "@/components/providers/SessionProvider";
import { reportsForUser, unreadNotificationCount } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import type { ReportCategory, ReportRecord } from "@/lib/types/report";
import { formatDate, formatDateTime } from "@/lib/utils/format";

const categoryIcons = {
  individual: Building,
  infrastructure: Construction,
} as const;

function homePath(report: ReportRecord): string {
  return `/reports/${report.category}/history/${report.id}`;
}

function StatTile({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint: string;
  icon: typeof Inbox;
}) {
  return (
    <div className="rounded-card border border-outline/20 bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption text-on-surface/55">{label}</span>
        <span className="grid size-8 place-items-center rounded-full bg-primary-container text-primary">
          <Icon aria-hidden strokeWidth={1.6} className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-title font-semibold tabular-nums leading-7 text-on-surface">
        {value}
      </p>
      <p className="mt-0.5 text-caption text-on-surface/45">{hint}</p>
    </div>
  );
}

export function CitizenHome() {
  const { user } = useSession();
  const { store, loading } = useAppStore();

  const reports = store ? reportsForUser(store, user) : [];
  const sorted = [...reports].sort(
    (a, b) =>
      new Date(b.statusUpdatedAt).getTime() -
      new Date(a.statusUpdatedAt).getTime(),
  );
  const open = reports.filter(
    (report) => report.status !== "completed" && report.status !== "rejected",
  );
  const completed = reports.filter((report) => report.status === "completed");
  const unread = store ? unreadNotificationCount(store, user.id) : 0;
  const recent = sorted.slice(0, 4);
  const enabled = store?.settings.enabledCategories ?? [
    "individual",
    "infrastructure",
  ];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-card border border-outline/20 bg-surface">
        <div className="relative bg-primary px-6 py-7 text-on-primary sm:px-8">
          <div
            aria-hidden
            className="absolute -right-16 -top-16 size-48 rounded-full border border-on-primary/15"
          />
          <div
            aria-hidden
            className="absolute -bottom-20 left-1/3 size-44 rounded-full border border-on-primary/10"
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-on-primary/12 px-3 py-1 text-caption font-medium text-on-primary/90">
                <BrandMark inverse className="size-6 rounded-[0.45rem]" />
                Cổng Góp ý &amp; Phản ánh
              </p>
              <p className="mt-4 text-label text-on-primary/75">Xin chào,</p>
              <h1 className="mt-1 text-display font-semibold tracking-tight sm:text-[2rem]">
                {user.fullName}
              </h1>
              <p className="mt-2 max-w-xl text-body leading-6 text-on-primary/80">
                Theo dõi phản ánh đã gửi, nhận cập nhật xử lý và gửi yêu cầu mới
                từ một nơi làm việc rõ ràng.
              </p>
              <p className="mt-3 inline-flex h-7 items-center rounded-full bg-on-primary/14 px-3 text-caption font-medium text-on-primary">
                {user.citizenProfile?.accountLevel ?? "Tài khoản người dân"}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row lg:w-[22rem]">
              <Link
                href="/feedback"
                className={buttonClasses({
                  size: "lg",
                  fullWidth: true,
                  className:
                    "bg-surface text-primary hover:bg-surface/92 active:bg-surface/85",
                })}
              >
                <FilePlus aria-hidden strokeWidth={1.6} className="size-4" />
                Gửi phản ánh
              </Link>
              <Link
                href="/lookup"
                className={buttonClasses({
                  variant: "secondary",
                  size: "lg",
                  fullWidth: true,
                  className:
                    "border-on-primary/25 bg-transparent text-on-primary hover:bg-on-primary/10 active:bg-on-primary/15",
                })}
              >
                <Search aria-hidden strokeWidth={1.6} className="size-4" />
                Tra cứu mã
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-3 border-t border-outline/15 bg-surface px-6 py-5 sm:grid-cols-3 sm:px-8">
          <StatTile
            label="Đang xử lý"
            value={open.length}
            hint="Báo cáo chưa kết thúc"
            icon={Inbox}
          />
          <StatTile
            label="Hoàn thành"
            value={completed.length}
            hint="Đã có kết quả xử lý"
            icon={CircleCheck}
          />
          <StatTile
            label="Thông báo"
            value={unread}
            hint="Cập nhật chưa đọc"
            icon={Bell}
          />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="recent-heading"
          className="rounded-card border border-outline/20 bg-surface p-5 sm:p-6"
        >
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2
                id="recent-heading"
                className="text-section font-semibold text-on-surface"
              >
                Phản ánh gần đây
              </h2>
              <p className="mt-0.5 text-caption text-on-surface/55">
                Cập nhật mới nhất trên báo cáo của bạn.
              </p>
            </div>
            <Link
              href="/reports"
              className="inline-flex shrink-0 items-center gap-1 text-label font-medium text-primary hover:underline"
            >
              Xem tất cả
              <ChevronRight aria-hidden strokeWidth={1.6} className="size-4" />
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <LoadingState label="Đang tải báo cáo" className="py-8" />
            ) : recent.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="Chưa có phản ánh"
                description="Gửi phản ánh đầu tiên để theo dõi toàn bộ quá trình xử lý."
                action={
                  <Link
                    href="/feedback"
                    className={buttonClasses({ size: "sm" })}
                  >
                    <FilePlus aria-hidden strokeWidth={1.6} className="size-4" />
                    Gửi phản ánh
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-2">
                {recent.map((report) => (
                  <li key={report.id}>
                    <Link
                      href={homePath(report)}
                      className="block rounded-card border border-outline/20 bg-surface p-4 transition-colors hover:border-primary/35 hover:bg-primary/3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-caption tabular-nums text-on-surface/55">
                          {report.code}
                        </span>
                        <StatusBadge status={report.status} />
                      </div>
                      <p className="mt-2 line-clamp-2 text-body font-semibold leading-5 text-on-surface">
                        {report.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-3 text-caption text-on-surface/55">
                        <span>{formatDateTime(report.statusUpdatedAt)}</span>
                        <span className="inline-flex items-center gap-0.5 text-primary">
                          Chi tiết
                          <ChevronRight
                            aria-hidden
                            strokeWidth={1.6}
                            className="size-3.5"
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section
            aria-labelledby="categories-heading"
            className="rounded-card border border-outline/20 bg-surface p-5 sm:p-6"
          >
            <h2
              id="categories-heading"
              className="text-section font-semibold text-on-surface"
            >
              Danh mục tiếp nhận
            </h2>
            <div className="mt-4 space-y-2">
              {(Object.keys(REPORT_CATEGORY_META) as ReportCategory[]).map(
                (category) => {
                  const meta = REPORT_CATEGORY_META[category];
                  const Icon = categoryIcons[category];
                  const isEnabled = enabled.includes(category);

                  if (!isEnabled) {
                    return (
                      <div
                        key={category}
                        className="flex items-center gap-3 rounded-card border border-outline/15 bg-surface-variant/50 p-3.5"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-variant text-on-surface/35">
                          <Icon aria-hidden strokeWidth={1.5} className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-label font-medium text-on-surface/45">
                            {meta.shortLabel}
                          </p>
                          <p className="text-caption text-on-surface/40">
                            Tạm đóng bởi quản trị hệ thống
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={category}
                      href={meta.basePath}
                      className="flex items-center gap-3 rounded-card border border-outline/20 bg-surface p-3.5 transition-colors hover:border-primary/35 hover:bg-primary/3"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-container text-primary">
                        <Icon aria-hidden strokeWidth={1.5} className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-label font-semibold text-on-surface">
                          {meta.shortLabel}
                        </p>
                        <p className="line-clamp-1 text-caption text-on-surface/55">
                          {meta.description}
                        </p>
                      </div>
                      <ChevronRight
                        aria-hidden
                        strokeWidth={1.6}
                        className="size-4 shrink-0 text-on-surface/35"
                      />
                    </Link>
                  );
                },
              )}
            </div>
          </section>

          <section
            aria-labelledby="process-heading"
            className="rounded-card border border-outline/20 bg-surface p-5 sm:p-6"
          >
            <h2
              id="process-heading"
              className="text-section font-semibold text-on-surface"
            >
              Quy trình xử lý
            </h2>
            <ol className="mt-4 space-y-2">
              {[
                {
                  icon: FilePlus,
                  title: "Gửi và tiếp nhận",
                  text: "Bạn gửi thông tin; cán bộ tiếp nhận kiểm tra tính hợp lệ.",
                },
                {
                  icon: ClipboardList,
                  title: "Phân công và xử lý",
                  text: "Đơn vị chuyên môn xác minh, có thể yêu cầu bổ sung.",
                },
                {
                  icon: CircleCheck,
                  title: "Phê duyệt và công bố",
                  text: "Cấp giám sát phê duyệt kết quả trước khi bạn nhận thông báo.",
                },
              ].map((step, index) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.title}
                    className="flex items-start gap-3 rounded-card border border-outline/15 bg-surface-variant/35 p-3.5"
                  >
                    <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-primary-container text-primary">
                      <Icon aria-hidden strokeWidth={1.5} className="size-4" />
                      <span
                        aria-hidden
                        className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-on-surface text-[0.5625rem] font-semibold text-surface tabular-nums"
                      >
                        {index + 1}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-label font-semibold text-on-surface">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-caption leading-5 text-on-surface/55">
                        {step.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <HotlineAction />
        <div className="flex items-center justify-between gap-3 rounded-card border border-outline/20 bg-surface px-4 py-3 lg:min-w-72">
          <div className="flex items-center gap-2 text-caption text-on-surface/55">
            <FileSearch aria-hidden strokeWidth={1.5} className="size-4" />
            Đã có mã báo cáo?
          </div>
          <Link
            href="/lookup"
            className="inline-flex items-center gap-1 text-label font-medium text-primary hover:underline"
          >
            Tra cứu
            <ArrowRight aria-hidden strokeWidth={1.6} className="size-3.5" />
          </Link>
        </div>
      </div>

      <p className="text-center text-caption text-on-surface/40">
        Bản mô phỏng · Dữ liệu lưu trên trình duyệt · Cập nhật{" "}
        {formatDate(new Date().toISOString())}
      </p>
    </div>
  );
}
