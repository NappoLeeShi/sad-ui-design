"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button, buttonClasses } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Section } from "@/components/ui/Section";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TextareaField } from "@/components/ui/TextareaField";
import { reportsForUser, transitionReport } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { REPORT_CATEGORY_META } from "@/lib/report-catalog";
import { REPORT_STATUS_META } from "@/lib/report-status";
import type { ReportCategory } from "@/lib/types/report";
import { formatDateTime } from "@/lib/utils/format";

import {
  ReportFacts,
  ReportInfoRequestSection,
  ReportNotFound,
  ReportRejectionSection,
  ReportResolutionSection,
  ReportTimelineSection,
  StatusTracker,
} from "./ReportSections";

export interface ReportDetailViewProps {
  category: ReportCategory;
  reportId: string;
}

function CitizenInfoResponse({ reportId }: { reportId: string }) {
  const { user } = useSession();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = value.trim();
    if (!message) {
      setError("Vui lòng nhập thông tin bổ sung.");
      return;
    }

    setSubmitting(true);
    const result = transitionReport({
      reportId,
      actorId: user.id,
      action: "provide_info",
      infoResponse: message,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Không thể gửi thông tin bổ sung.");
      return;
    }

    setError(undefined);
    setSuccess(true);
    setValue("");
  }

  if (success) {
    return (
      <Notice tone="success" title="Đã gửi thông tin bổ sung">
        Báo cáo đã được chuyển lại cho cán bộ xử lý. Bạn sẽ nhận thông báo khi
        có cập nhật tiếp theo.
      </Notice>
    );
  }

  return (
    <Section
      title="Bổ sung thông tin"
      description="Cán bộ xử lý đang cần thêm thông tin để tiếp tục xác minh."
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <TextareaField
          id="info-response"
          label="Thông tin bổ sung"
          required
          error={error}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(undefined);
          }}
          rows={4}
          maxLength={1500}
          placeholder="Trả lời trực tiếp nội dung cán bộ đã yêu cầu…"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption tabular-nums text-on-surface/50">
            {value.length}/1500
          </p>
          <Button type="submit" loading={submitting}>
            <Send aria-hidden strokeWidth={1.6} className="size-4" />
            Gửi bổ sung
          </Button>
        </div>
      </form>
    </Section>
  );
}

export function ReportDetailView({
  category,
  reportId,
}: ReportDetailViewProps) {
  const { user } = useSession();
  const { store, loading } = useAppStore();
  const meta = REPORT_CATEGORY_META[category];

  if (loading) {
    return <LoadingState label="Đang mở báo cáo" />;
  }

  const report = store
    ? reportsForUser(store, user).find(
        (item) =>
          item.id.toLowerCase() === reportId.toLowerCase() ||
          item.code.toLowerCase() === reportId.toLowerCase(),
      )
    : undefined;

  if (!report) {
    return (
      <ReportNotFound
        description={`Báo cáo ${reportId} không tồn tại trong lịch sử ${meta.shortLabel.toLowerCase()} của bạn.`}
        action={
          <Link href={meta.historyPath} className={buttonClasses()}>
            Về lịch sử yêu cầu
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-caption font-medium tabular-nums text-on-surface/55">
              {report.code}
            </p>
            <p className="mt-1 text-caption font-medium text-primary">
              {meta.label}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <StatusBadge status={report.status} />
            <PriorityBadge priority={report.priority} />
          </div>
        </div>

        <h2 className="mt-3 text-title font-semibold leading-6 text-on-surface">
          {report.title}
        </h2>
        <p className="mt-2 whitespace-pre-line text-body leading-6 text-on-surface/70">
          {report.description}
        </p>

        <div className="mt-4 space-y-1 rounded-card border border-outline/25 bg-surface-variant/40 px-4 py-3">
          <p className="text-caption text-on-surface/55">
            Gửi lúc {formatDateTime(report.submittedAt)}
          </p>
          <p className="text-caption leading-5 text-on-surface/60">
            {REPORT_STATUS_META[report.status].description}
          </p>
          {report.dueAt && report.status !== "completed" && (
            <p className="text-caption text-on-surface/55">
              Thời hạn xử lý dự kiến: {formatDateTime(report.dueAt)}
            </p>
          )}
        </div>
      </section>

      <StatusTracker report={report} />
      <ReportRejectionSection report={report} />
      <ReportInfoRequestSection report={report} />

      {report.status === "info_requested" && !report.infoRequest?.response && (
        <CitizenInfoResponse reportId={report.id} />
      )}

      <ReportResolutionSection report={report} />
      <ReportFacts report={report} />
      <ReportTimelineSection report={report} />
    </div>
  );
}
