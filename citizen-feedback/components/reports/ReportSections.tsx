import {
  CircleCheck,
  CircleX,
  Clock,
  FileText,
  MessageSquareText,
} from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { Notice } from "@/components/ui/Notice";
import { ReadOnlyAccountCard } from "@/components/ui/ReadOnlyAccountCard";
import { Section } from "@/components/ui/Section";
import { StatusBadge } from "@/components/ui/StatusBadge";
import reportOptionsJson from "@/data/mock/report_options.json";
import {
  REPORT_STATUS_META,
  REPORT_STATUS_PATH,
} from "@/lib/report-status";
import { TIMELINE_ACTION_LABELS } from "@/lib/workflow";
import type {
  IndividualReportDetails,
  InfrastructureReportDetails,
  ReportOptions,
  ReportRecord,
  SelectOption,
} from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";
import { formatCoordinates, formatDateTime } from "@/lib/utils/format";

const reportOptions = reportOptionsJson as ReportOptions;

function optionLabel(
  options: SelectOption[],
  value?: string,
): string | undefined {
  if (!value) return undefined;
  return options.find((option) => option.value === value)?.label ?? value;
}

export function DetailRow({
  label,
  value,
}: {
  label: string;
  value?: ReactNode;
}) {
  if (value === undefined || value === null || value === "") return null;

  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 text-body">
      <dt className="text-label leading-6 text-on-surface/60">{label}</dt>
      <dd className="min-w-0 break-words font-medium leading-6 text-on-surface">
        {value}
      </dd>
    </div>
  );
}

function DetailList({ children }: { children: ReactNode }) {
  return (
    <dl className="space-y-2.5 rounded-card border border-outline/25 bg-surface-variant/40 px-4 py-3.5">
      {children}
    </dl>
  );
}

function IndividualDetailsSection({
  details,
}: {
  details: IndividualReportDetails;
}) {
  const options = reportOptions.individual;
  const subjectType = optionLabel(options.subjectTypes, details.subjectType);
  const behavior =
    details.behaviorType === "other" && details.behaviorOther
      ? details.behaviorOther
      : optionLabel(options.behaviors, details.behaviorType);
  const occurredAt = details.timeUnknown
    ? "Không xác định"
    : details.occurredAt
      ? formatDateTime(details.occurredAt)
      : undefined;

  return (
    <Section title="Thông tin đối tượng">
      <DetailList>
        <DetailRow label="Đối tượng" value={subjectType} />
        <DetailRow label="Tên tổ chức" value={details.organizationName} />
        <DetailRow label="Vai trò" value={details.representativeRole} />
        <DetailRow label="Họ tên" value={details.subjectName} />
        <DetailRow label="Mã định danh" value={details.subjectIdentifier} />
        <DetailRow label="Địa chỉ" value={details.subjectAddress} />
        <DetailRow label="Mô tả" value={details.subjectDescription} />
        <DetailRow label="Hành vi" value={behavior} />
        <DetailRow label="Thời gian xảy ra" value={occurredAt} />
      </DetailList>
    </Section>
  );
}

function InfrastructureDetailsSection({
  details,
}: {
  details: InfrastructureReportDetails;
}) {
  const options = reportOptions.infrastructure;
  const infrastructureType =
    details.infrastructureType === "other" && details.infrastructureTypeOther
      ? details.infrastructureTypeOther
      : optionLabel(options.types, details.infrastructureType);
  const issueType =
    details.issueType === "other" && details.issueTypeOther
      ? details.issueTypeOther
      : optionLabel(options.issues, details.issueType);

  return (
    <Section title="Thông tin hạ tầng">
      <DetailList>
        <DetailRow label="Loại hạ tầng" value={infrastructureType} />
        <DetailRow label="Sự cố" value={issueType} />
        <DetailRow
          label="Mức độ ảnh hưởng"
          value={optionLabel(options.severities, details.severity)}
        />
        <DetailRow label="Tóm tắt" value={details.summary} />
      </DetailList>
    </Section>
  );
}

function LocationSection({ report }: { report: ReportRecord }) {
  const location = report.location;
  const locationUnknown =
    (report.category === "individual" && report.details.locationUnknown) ||
    Boolean(location?.unknown);
  const lat = location?.lat;
  const lng = location?.lng;
  const hasCoordinates = lat !== undefined && lng !== undefined;

  if (!locationUnknown && !location?.address && !hasCoordinates) return null;

  return (
    <Section title="Vị trí phản ánh">
      <DetailList>
        {locationUnknown ? (
          <DetailRow label="Vị trí" value="Không xác định" />
        ) : (
          <>
            <DetailRow label="Địa chỉ" value={location?.address} />
            {hasCoordinates && (
              <DetailRow label="Tọa độ" value={formatCoordinates(lat, lng)} />
            )}
          </>
        )}
      </DetailList>
    </Section>
  );
}

function EvidenceSection({ report }: { report: ReportRecord }) {
  if (report.evidence.length === 0) return null;

  return (
    <Section title="Hình ảnh đính kèm">
      <ul className="grid grid-cols-3 gap-2">
        {report.evidence.map((image, index) => (
          <li
            key={image.id}
            className="relative aspect-square overflow-hidden rounded-control border border-outline/25 bg-surface-variant"
          >
            <Image
              src={image.dataUrl}
              alt={`Ảnh đính kèm ${index + 1}: ${image.name}`}
              fill
              unoptimized
              sizes="(max-width: 430px) 30vw, 128px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      <p className="text-caption text-on-surface/55">
        {report.evidence.length} ảnh đính kèm
      </p>
    </Section>
  );
}

export function ReportFacts({
  report,
  showReporter = true,
}: {
  report: ReportRecord;
  showReporter?: boolean;
}) {
  return (
    <>
      {showReporter && (
        <Section title="Người gửi">
          <ReadOnlyAccountCard reporter={report.reporter} />
        </Section>
      )}

      {report.category === "individual" ? (
        <IndividualDetailsSection details={report.details} />
      ) : (
        <InfrastructureDetailsSection details={report.details} />
      )}

      <LocationSection report={report} />
      <EvidenceSection report={report} />
    </>
  );
}

export function StatusTracker({ report }: { report: ReportRecord }) {
  if (report.status === "rejected") {
    return (
      <div className="rounded-card border border-error/25 bg-error-container/60 p-4">
        <div className="flex items-center gap-2 text-on-error-container">
          <CircleX aria-hidden strokeWidth={1.6} className="size-4" />
          <p className="text-label font-semibold">Báo cáo không được tiếp nhận</p>
        </div>
        <p className="mt-1.5 text-caption leading-5 text-on-surface/70">
          {report.rejectionReason ??
            "Báo cáo không thuộc phạm vi tiếp nhận của hệ thống."}
        </p>
      </div>
    );
  }

  const currentIndex =
    report.status === "info_requested"
      ? REPORT_STATUS_PATH.indexOf("processing")
      : REPORT_STATUS_PATH.indexOf(report.status);

  return (
    <div className="rounded-card border border-outline/20 bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-label font-semibold text-on-surface">
          Tiến độ xử lý
        </p>
        <StatusBadge status={report.status} />
      </div>

      {report.status === "info_requested" && (
        <p className="mt-2 rounded-control bg-error-container/60 px-3 py-2 text-caption leading-5 text-on-error-container">
          Đang tạm dừng để bạn bổ sung thông tin.
        </p>
      )}

      <ol className="mt-4 space-y-0">
        {REPORT_STATUS_PATH.map((status, index) => {
          const done = index < currentIndex;
          const active = index === currentIndex;
          const meta = REPORT_STATUS_META[status];

          return (
            <li key={status} className="relative flex gap-3 pb-4 last:pb-0">
              <span
                aria-hidden
                className="relative flex w-5 shrink-0 justify-center"
              >
                <span
                  className={cn(
                    "mt-1 grid size-4 place-items-center rounded-full",
                    done && "bg-primary text-on-primary",
                    active && "border-2 border-primary bg-surface",
                    !done && !active && "border border-outline/40 bg-surface",
                  )}
                >
                  {done && <CircleCheck strokeWidth={2.5} className="size-3" />}
                </span>
                {index < REPORT_STATUS_PATH.length - 1 && (
                  <span
                    className={cn(
                      "absolute bottom-[-0.9rem] top-5 w-px",
                      done ? "bg-primary" : "bg-outline/30",
                    )}
                  />
                )}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p
                  className={cn(
                    "text-label leading-5",
                    active
                      ? "font-semibold text-primary"
                      : done
                        ? "font-medium text-on-surface"
                        : "text-on-surface/45",
                  )}
                >
                  {meta.label}
                </p>
                {active && (
                  <p className="mt-0.5 text-caption leading-5 text-on-surface/55">
                    {meta.description}
                  </p>
                )}
              </div>
              {active && (
                <Clock
                  aria-hidden
                  strokeWidth={1.6}
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function ReportResolutionSection({ report }: { report: ReportRecord }) {
  const resolution = report.resolution;
  if (!resolution) return null;

  const approved = Boolean(resolution.approvedAt);

  return (
    <Section title={approved ? "Kết quả đã phê duyệt" : "Kết quả đang chờ duyệt"}>
      <div className="space-y-3 rounded-card border border-primary/20 bg-primary-container/40 p-4">
        <div className="flex items-center gap-2 text-primary">
          <CircleCheck aria-hidden strokeWidth={1.6} className="size-4" />
          <p className="text-label font-semibold">
            {approved ? "Đã phê duyệt và công bố" : "Đơn vị đã gửi kết quả"}
          </p>
        </div>
        <p className="whitespace-pre-line text-body leading-6 text-on-surface">
          {resolution.summary}
        </p>
        {resolution.actions && (
          <div>
            <p className="text-caption font-semibold uppercase tracking-[0.1em] text-on-surface/50">
              Các bước đã thực hiện
            </p>
            <p className="mt-1 whitespace-pre-line text-label leading-5 text-on-surface/70">
              {resolution.actions}
            </p>
          </div>
        )}
        <dl className="grid gap-1 border-t border-primary/15 pt-3 text-caption text-on-surface/60">
          <div className="flex flex-wrap justify-between gap-1">
            <dt>Người xử lý</dt>
            <dd className="font-medium text-on-surface">
              {resolution.resolvedByName}
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-1">
            <dt>Thời điểm gửi kết quả</dt>
            <dd className="tabular-nums">{formatDateTime(resolution.resolvedAt)}</dd>
          </div>
          {approved && resolution.approvedAt && (
            <div className="flex flex-wrap justify-between gap-1">
              <dt>Phê duyệt bởi {resolution.approvedByName}</dt>
              <dd className="tabular-nums">
                {formatDateTime(resolution.approvedAt)}
              </dd>
            </div>
          )}
          {resolution.returnNote && (
            <div className="rounded-control bg-error-container/50 px-2.5 py-2 text-on-error-container">
              <dt className="font-semibold">Lần trả lại gần nhất</dt>
              <dd className="mt-0.5">{resolution.returnNote}</dd>
            </div>
          )}
        </dl>
      </div>
    </Section>
  );
}

export function ReportInfoRequestSection({
  report,
}: {
  report: ReportRecord;
}) {
  const request = report.infoRequest;
  if (!request) return null;

  return (
    <Section title="Yêu cầu bổ sung thông tin">
      <div className="space-y-3 rounded-card border border-error/25 bg-error-container/40 p-4">
        <div className="flex items-center gap-2 text-on-error-container">
          <MessageSquareText aria-hidden strokeWidth={1.6} className="size-4" />
          <p className="text-label font-semibold">
            {request.response ? "Đã bổ sung thông tin" : "Cần bạn phản hồi"}
          </p>
        </div>
        <p className="text-body leading-6 text-on-surface">{request.message}</p>
        <p className="text-caption text-on-surface/55">
          {request.requestedByName} · {formatDateTime(request.requestedAt)}
        </p>
        {request.response && (
          <div className="rounded-control border border-outline/20 bg-surface p-3">
            <p className="text-caption font-semibold text-on-surface/55">
              Phản hồi của bạn
            </p>
            <p className="mt-1 whitespace-pre-line text-label leading-5 text-on-surface">
              {request.response}
            </p>
            {request.respondedAt && (
              <p className="mt-1.5 text-caption text-on-surface/45">
                {request.respondedByName} ·{" "}
                {formatDateTime(request.respondedAt)}
              </p>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}

export function ReportRejectionSection({ report }: { report: ReportRecord }) {
  if (report.status !== "rejected") return null;

  return (
    <Notice tone="error" title="Lý do không tiếp nhận">
      {report.rejectionReason ??
        "Báo cáo không thuộc phạm vi tiếp nhận của hệ thống."}
    </Notice>
  );
}

export function ReportTimelineSection({ report }: { report: ReportRecord }) {
  if (report.timeline.length === 0) return null;

  const events = [...report.timeline].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );

  return (
    <Section title="Lịch sử xử lý">
      <ol className="rounded-card border border-outline/20 bg-surface px-4 py-4">
        {events.map((event, index) => {
          const current = index === events.length - 1;

          return (
            <li
              key={event.id}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              <span
                aria-hidden
                className="relative flex w-2.5 shrink-0 justify-center"
              >
                <span
                  className={cn(
                    "mt-1.5 size-2.5 rounded-full",
                    current
                      ? "bg-primary"
                      : "border border-outline/60 bg-surface",
                  )}
                />
                {!current && (
                  <span className="absolute bottom-[-1rem] top-5 w-px bg-outline/30" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-body font-medium text-on-surface">
                    {TIMELINE_ACTION_LABELS[event.action]}
                  </p>
                  <p className="text-caption tabular-nums text-on-surface/55">
                    {formatDateTime(event.at)}
                  </p>
                </div>
                <p className="mt-0.5 text-caption text-on-surface/50">
                  {event.actorName} · {REPORT_STATUS_META[event.toStatus].label}
                </p>
                {event.note && (
                  <p className="mt-1 whitespace-pre-line text-label leading-5 text-on-surface/60">
                    {event.note}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

export function ReportNotFound({
  title = "Không tìm thấy báo cáo",
  description = "Báo cáo không tồn tại hoặc bạn không có quyền xem.",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-2 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary-container text-primary">
        <FileText aria-hidden strokeWidth={1.5} className="size-6" />
      </span>
      <h2 className="mt-4 text-section font-semibold text-on-surface">{title}</h2>
      <p className="mt-1.5 max-w-[34ch] text-body text-on-surface/65">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
