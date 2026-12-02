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
    <div className="rounded-card border border-outline/15 bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption text-on-surface/55">{label}</span>
        <Icon aria-hidden strokeWidth={1.6} className="size-4 text-primary" />
      </div>
      <p className="mt-2 text-title font-semibold tabular-nums leading-7 text-on-surface">
        {value}
      </p>
      <p className="mt-0.5 text-[0.6875rem] leading-4 text-on-surface/45">
        {hint}
      </p>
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
  const recent = sorted.slice(0, 3);
  const enabled = store?.settings.enabledCategories ?? [
    "individual",
    "infrastructure",
  ];

  return (
    <>
      <header className="relative overflow-hidden bg-primary px-5 pb-10 pt-5 text-on-primary">
        <div
          aria-hidden
          className="absolute -right-12 -top-16 size-48 rounded-full border border-on-primary/15"
        />
        <div
          aria-hidden
          className="absolute -bottom-20 -left-10 size-44 rounded-full border border-on-primary/10"
        />

        <div className="relative flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <BrandMark inverse className="size-8 rounded-[0.55rem]" />
            <span>
              <span className="block text-label font-semibold tracking-[0.1em]">
                SAD
              </span>
              <span className="block text-[0.625rem] text-on-primary/65">
                Cổng Góp ý &amp; Phản ánh
              </span>
            </span>
          </span>

          <Link
            href="/notifications"
            aria-label={
              unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo"
            }
            className="relative grid size-9 place-items-center rounded-full bg-on-primary/12 text-on-primary transition-colors hover:bg-on-primary/20"
          >
            <Bell aria-hidden strokeWidth={1.6} className="size-5" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-surface px-1 text-[0.625rem] font-semibold leading-4 text-primary">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>
        </div>

        <div className="relative mt-7">
          <p className="text-label text-on-primary/70">Xin chào,</p>
          <h1 className="mt-1 text-[1.65rem] font-semibold leading-8 tracking-tight">
            {user.fullName}
          </h1>
          <p className="mt-1.5 inline-flex h-6 items-center rounded-full bg-on-primary/15 px-2.5 text-caption font-medium text-on-primary">
            {user.citizenProfile?.accountLevel ?? "Tài khoản người dân"}
          </p>
        </div>

        <div className="relative mt-6 flex gap-2">
          <Link
            href="/feedback"
            className={buttonClasses({
              size: "md",
              fullWidth: true,
              className:
                "bg-surface text-primary hover:bg-surface/90 active:bg-surface/80",
            })}
          >
            <FilePlus aria-hidden strokeWidth={1.6} className="size-4" />
            Gửi phản ánh
          </Link>
          <Link
            href="/lookup"
            aria-label="Tra cứu theo mã"
            className={buttonClasses({
              variant: "secondary",
              size: "md",
              className:
                "border-on-primary/25 bg-transparent text-on-primary hover:bg-on-primary/10 active:bg-on-primary/15",
            })}
          >
            <Search aria-hidden strokeWidth={1.6} className="size-4" />
            Tra cứu
          </Link>
        </div>
      </header>

      <main className="flex-1 px-5 pb-8">
        <div className="-mt-6 grid grid-cols-3 gap-2">
          <StatTile
            label="Đang xử lý"
            value={open.length}
            hint="Chưa kết thúc"
            icon={Inbox}
          />
          <StatTile
            label="Hoàn thành"
            value={completed.length}
            hint="Đã có kết quả"
            icon={CircleCheck}
          />
          <StatTile
            label="Thông báo"
            value={unread}
            hint="Chưa đọc"
            icon={Bell}
          />
        </div>

        <section aria-labelledby="recent-heading" className="mt-7">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2
                id="recent-heading"
                className="text-section font-semibold text-on-surface"
              >
                Phản ánh gần đây
              </h2>
              <p className="mt-0.5 text-caption text-on-surface/50">
                Cập nhật mới nhất trên báo cáo của bạn.
              </p>
            </div>
            <Link
              href="/reports"
              className="inline-flex shrink-0 items-center gap-1 text-label font-medium text-primary"
            >
              Xem tất cả
              <ChevronRight aria-hidden strokeWidth={1.6} className="size-4" />
            </Link>
          </div>

          <div className="mt-3">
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
                      className="block rounded-card border border-outline/25 bg-surface p-3.5 transition-colors hover:border-primary/35 hover:bg-primary/2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono text-caption tabular-nums text-on-surface/50">
                          {report.code}
                        </span>
                        <StatusBadge status={report.status} />
                      </div>
                      <p className="mt-2 line-clamp-2 text-body font-semibold leading-5 text-on-surface">
                        {report.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-3 text-caption text-on-surface/50">
                        <span>{formatDateTime(report.statusUpdatedAt)}</span>
                        <span className="inline-flex items-center gap-0.5">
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

        <section aria-labelledby="categories-heading" className="mt-7">
          <h2
            id="categories-heading"
            className="text-section font-semibold text-on-surface"
          >
            Danh mục tiếp nhận
          </h2>
          <div className="mt-3 space-y-2">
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
                    className="flex items-center gap-3 rounded-card border border-outline/25 bg-surface p-3.5 transition-colors hover:border-primary/35 hover:bg-primary/2"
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

        <section aria-labelledby="process-heading" className="mt-7">
          <h2
            id="process-heading"
            className="text-section font-semibold text-on-surface"
          >
            Một phản ánh đi qua đâu?
          </h2>
          <ol className="mt-3 space-y-2">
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
                  className="flex items-start gap-3 rounded-card border border-outline/20 bg-surface p-3.5"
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

        <div className="mt-7">
          <HotlineAction />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-card border border-outline/20 bg-surface-variant/40 px-4 py-3">
          <div className="flex items-center gap-2 text-caption text-on-surface/55">
            <FileSearch aria-hidden strokeWidth={1.5} className="size-4" />
            Đã có mã báo cáo?
          </div>
          <Link
            href="/lookup"
            className="inline-flex items-center gap-1 text-label font-medium text-primary"
          >
            Tra cứu
            <ArrowRight aria-hidden strokeWidth={1.6} className="size-3.5" />
          </Link>
        </div>

        <p className="mt-6 text-center text-caption text-on-surface/40">
          Bản mô phỏng · Dữ liệu lưu trên trình duyệt · Cập nhật{" "}
          {formatDate(new Date().toISOString())}
        </p>
      </main>
    </>
  );
}
