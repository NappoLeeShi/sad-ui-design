"use client";

import {
  ArrowLeft,
  CalendarClock,
  Check,
  ClipboardCheck,
  CircleAlert,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button, buttonClasses } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { findReport, unitName } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import {
  REPORT_PRIORITY_META,
  REPORT_STATUS_META,
  ROLE_HOME,
} from "@/lib/report-status";
import type { WorkflowAction } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";
import { formatDateTime } from "@/lib/utils/format";
import { getAvailableActions, isOverdue } from "@/lib/workflow";

import {
  ReportFacts,
  ReportInfoRequestSection,
  ReportNotFound,
  ReportRejectionSection,
  ReportResolutionSection,
  ReportTimelineSection,
  StatusTracker,
} from "../reports/ReportSections";
import { ReportActionDialog } from "./ReportActionDialog";

function MetaRow({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  tone?: "default" | "danger";
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="text-caption text-on-surface/50">{label}</dt>
      <dd
        className={cn(
          "max-w-[62%] text-right text-label font-medium",
          tone === "danger" ? "text-error" : "text-on-surface",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export function ReportWorkspace({ reportId }: { reportId: string }) {
  const { user } = useSession();
  const { store, loading } = useAppStore();
  const [action, setAction] = useState<WorkflowAction | null>(null);
  const [flash, setFlash] = useState<{
    message: string;
    persisted: boolean;
  } | null>(null);

  if (loading) {
    return <LoadingState label="Đang mở hồ sơ báo cáo" />;
  }

  const report = store ? findReport(store, reportId) : undefined;

  const canView =
    store &&
    report &&
    (user.role === "intake" ||
      user.role === "supervisor" ||
      user.role === "admin" ||
      (user.role === "processing" &&
        report.assignedOfficerId === user.id));

  if (!store || !report || !canView) {
    return (
      <ReportNotFound
        description="Báo cáo không tồn tại hoặc không thuộc phạm vi bạn được phép xem."
        action={
          <Link
            href={
              user.role === "admin" ? "/admin" : `${ROLE_HOME[user.role]}/reports`
            }
            className={buttonClasses()}
          >
            Về danh sách báo cáo
          </Link>
        }
      />
    );
  }

  const meta = REPORT_CATEGORY_META[report.category];
  const statusMeta = REPORT_STATUS_META[report.status];
  const actions = getAvailableActions(report, user);
  const overdue = isOverdue(report);
  const listHref =
    user.role === "admin" ? "/admin" : `${ROLE_HOME[user.role]}/reports`;
  const assignedUnit = unitName(store, report.assignedUnitId);
  const assignedOfficer = store.users.find(
    (item) => item.id === report.assignedOfficerId,
  );

  return (
    <div className="space-y-5">
      <Link
        href={listHref}
        className="inline-flex items-center gap-1.5 text-label font-medium text-on-surface/60 transition-colors hover:text-primary"
      >
        <ArrowLeft aria-hidden strokeWidth={1.6} className="size-4" />
        Quay lại danh sách
      </Link>

      {flash && (
        <Notice
          tone={flash.persisted ? "success" : "warning"}
          title={flash.persisted ? "Đã cập nhật báo cáo" : "Cập nhật chưa được lưu lâu dài"}
        >
          {flash.persisted
            ? `${flash.message} cho ${report.code}. Nhật ký và thông báo đã được ghi nhận.`
            : `${flash.message} đã được ghi nhận trong phiên này, nhưng trình duyệt không lưu được dữ liệu mô phỏng.`}
        </Notice>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-5">
          <section className="rounded-card border border-outline/20 bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-caption tabular-nums text-on-surface/50">
                  {report.code}
                </span>
                <span aria-hidden className="text-on-surface/30">
                  ·
                </span>
                <span className="text-caption font-medium text-primary">
                  {meta.label}
                </span>
                <PriorityBadge priority={report.priority} />
                {overdue && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-error/30 bg-error-container px-2 py-0.5 text-caption font-medium text-on-error-container">
                    <CircleAlert
                      aria-hidden
                      strokeWidth={1.8}
                      className="size-3"
                    />
                    Quá hạn
                  </span>
                )}
              </div>
              <StatusBadge status={report.status} />
            </div>

            <h1 className="mt-3 text-title font-semibold leading-7 tracking-tight text-on-surface sm:text-[1.65rem] sm:leading-8">
              {report.title}
            </h1>
            <p className="mt-2 whitespace-pre-line text-body leading-6 text-on-surface/70">
              {report.description}
            </p>

            <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-outline/15 pt-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <UserRound
                  aria-hidden
                  strokeWidth={1.5}
                  className="mt-0.5 size-4 shrink-0 text-on-surface/40"
                />
                <div className="min-w-0">
                  <dt className="text-caption text-on-surface/50">Người gửi</dt>
                  <dd className="truncate text-label font-medium text-on-surface">
                    {report.reporter.fullName}
                    {report.reporter.phone
                      ? ` · ${report.reporter.phone}`
                      : ""}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarClock
                  aria-hidden
                  strokeWidth={1.5}
                  className="mt-0.5 size-4 shrink-0 text-on-surface/40"
                />
                <div className="min-w-0">
                  <dt className="text-caption text-on-surface/50">
                    Gửi lúc
                  </dt>
                  <dd className="text-label font-medium tabular-nums text-on-surface">
                    {formatDateTime(report.submittedAt)}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <StatusTracker report={report} />
          <ReportRejectionSection report={report} />
          <ReportInfoRequestSection report={report} />
          <ReportResolutionSection report={report} />
          <ReportFacts report={report} />
          <ReportTimelineSection report={report} />
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <section className="rounded-card border border-primary/20 bg-surface p-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck
                aria-hidden
                strokeWidth={1.6}
                className="size-4 text-primary"
              />
              <h2 className="text-section font-semibold text-on-surface">
                Hành động
              </h2>
            </div>
            <p className="mt-1.5 text-caption leading-5 text-on-surface/60">
              {statusMeta.description}
            </p>

            {actions.length === 0 ? (
              <p className="mt-3 rounded-control border border-outline/20 bg-surface-variant/60 px-3 py-2.5 text-caption leading-5 text-on-surface/60">
                {user.role === "admin"
                  ? "Quản trị viên chỉ theo dõi hồ sơ, không trực tiếp xử lý báo cáo."
                  : report.status === "completed" || report.status === "rejected"
                    ? "Hồ sơ đã kết thúc. Không còn hành động nào cần thực hiện."
                    : "Không có hành động nào dành cho vai trò của bạn ở trạng thái hiện tại."}
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {actions.map((item) => (
                  <Button
                    key={item.action}
                    variant={item.tone === "danger" ? "danger" : item.tone === "secondary" ? "secondary" : "primary"}
                    fullWidth
                    onClick={() => {
                      setFlash(null);
                      setAction(item.action);
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-card border border-outline/20 bg-surface p-4">
            <h2 className="text-section font-semibold text-on-surface">
              Thông tin xử lý
            </h2>
            <dl className="mt-2 divide-y divide-outline/12">
              <MetaRow label="Danh mục" value={meta.label} />
              <MetaRow
                label="Đơn vị"
                value={assignedUnit}
              />
              <MetaRow
                label="Cán bộ"
                value={
                  assignedOfficer
                    ? `${assignedOfficer.fullName} · ${assignedOfficer.title}`
                    : "Chưa phân công"
                }
              />
              <MetaRow
                label="Ưu tiên"
                value={REPORT_PRIORITY_META[report.priority].label}
                tone="default"
              />
              <MetaRow
                label="Hạn xử lý"
                value={
                  report.dueAt ? formatDateTime(report.dueAt) : "Chưa đặt"
                }
                tone={overdue ? "danger" : "default"}
              />
              <MetaRow
                label="Cập nhật"
                value={formatDateTime(report.statusUpdatedAt)}
              />
              <MetaRow
                label="Tệp đính kèm"
                value={`${report.evidence.length} ảnh`}
              />
            </dl>
          </section>

          <Notice tone="info" title="Phiên mô phỏng">
            Hành động được lưu trên trình duyệt của bạn, không gửi tới máy chủ
            thật. Mọi thay đổi đều xuất hiện ngay ở vai trò người dân.
          </Notice>

          {report.status === "completed" && (
            <p className="flex items-center gap-1.5 px-1 text-caption text-on-surface/50">
              <Check aria-hidden strokeWidth={2} className="size-3.5 text-primary" />
              Đã phê duyệt và công bố kết quả.
            </p>
          )}
        </aside>
      </div>

      <ReportActionDialog
        open={action !== null}
        action={action}
        report={report}
        store={store}
        onClose={() => setAction(null)}
        onSuccess={(message, persisted) => {
          setAction(null);
          setFlash({ message, persisted });
        }}
      />
    </div>
  );
}
