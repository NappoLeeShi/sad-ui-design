"use client";

import { useState, type FormEvent } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { SelectField } from "@/components/ui/SelectField";
import { TextareaField } from "@/components/ui/TextareaField";
import { officerOptions, transitionReport } from "@/lib/mock/store";
import {
  REPORT_PRIORITIES,
  REPORT_PRIORITY_META,
} from "@/lib/report-status";
import type { AppStore } from "@/lib/types/domain";
import type {
  ReportPriority,
  ReportRecord,
  WorkflowAction,
} from "@/lib/types/report";
import { WORKFLOW_ACTIONS } from "@/lib/workflow";

export interface ReportActionDialogProps {
  open: boolean;
  action: WorkflowAction | null;
  report: ReportRecord;
  store: AppStore;
  onClose: () => void;
  onSuccess: (message: string, persisted: boolean) => void;
}

function defaultDueDate(report: ReportRecord): string {
  const base = report.dueAt ? new Date(report.dueAt) : new Date();
  const date = new Date(base);
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

export function ReportActionDialog({
  open,
  action,
  report,
  store,
  onClose,
  onSuccess,
}: ReportActionDialogProps) {
  const { user } = useSession();
  const [note, setNote] = useState("");
  const [unitId, setUnitId] = useState(
    report.assignedUnitId ?? store.units.find((unit) => unit.active)?.id ?? "",
  );
  const [officerId, setOfficerId] = useState(report.assignedOfficerId ?? "");
  const [priority, setPriority] = useState<ReportPriority>(report.priority);
  const [dueAt, setDueAt] = useState(defaultDueDate(report));
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  if (!action) return null;

  const meta = WORKFLOW_ACTIONS[action];
  const officers = officerOptions(store, unitId).filter(
    (officer) => officer.unitId === unitId,
  );

  function reset() {
    setNote("");
    setError(undefined);
    setSubmitting(false);
  }

  function close() {
    reset();
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action) return;
    const trimmed = note.trim();

    if (action === "reject" && !trimmed) {
      setError("Vui lòng nhập lý do không tiếp nhận.");
      return;
    }
    if (action === "request_info" && !trimmed) {
      setError("Vui lòng nhập nội dung cần bổ sung.");
      return;
    }
    if (action === "resolve" && !trimmed) {
      setError("Vui lòng nhập kết quả xử lý.");
      return;
    }
    if (action === "return" && !trimmed) {
      setError("Vui lòng nhập lý do trả lại.");
      return;
    }
    if (action === "assign") {
      if (!unitId) {
        setError("Vui lòng chọn đơn vị xử lý.");
        return;
      }
      if (!officerId) {
        setError("Vui lòng chọn cán bộ xử lý thuộc đơn vị.");
        return;
      }
    }

    setSubmitting(true);
    const result = transitionReport({
      reportId: report.id,
      actorId: user.id,
      action,
      note:
        action === "reject" || action === "resolve" || action === "request_info"
          ? undefined
          : trimmed || undefined,
      rejectionReason: action === "reject" ? trimmed : undefined,
      infoMessage: action === "request_info" ? trimmed : undefined,
      resolution:
        action === "resolve"
          ? { summary: trimmed, actions: undefined }
          : undefined,
      assignment:
        action === "assign"
          ? {
              unitId,
              officerId,
              priority,
              dueAt: dueAt ? new Date(`${dueAt}T17:00:00`).toISOString() : undefined,
            }
          : undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Không thể thực hiện hành động.");
      return;
    }

    onSuccess(meta.label, result.persisted ?? true);
    reset();
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title={meta.label}
      description={meta.description}
      panelClassName="max-w-lg"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={close}
            disabled={submitting}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="report-action-form"
            variant={meta.tone === "danger" ? "danger" : "primary"}
            loading={submitting}
          >
            {meta.shortLabel}
          </Button>
        </>
      }
    >
      <form
        id="report-action-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="rounded-control border border-outline/20 bg-surface-variant/50 px-3 py-2.5">
          <p className="font-mono text-caption text-on-surface/50">
            {report.code}
          </p>
          <p className="mt-0.5 text-label font-medium text-on-surface">
            {report.title}
          </p>
        </div>

        {action === "assign" ? (
          <>
            <SelectField
              id="assign-unit"
              label="Đơn vị xử lý"
              required
              value={unitId}
              onChange={(event) => {
                setUnitId(event.target.value);
                setOfficerId("");
                setError(undefined);
              }}
              options={store.units
                .filter((unit) => unit.active)
                .map((unit) => ({ value: unit.id, label: unit.name }))}
              placeholder="Chọn đơn vị"
            />

            <SelectField
              id="assign-officer"
              label="Cán bộ xử lý"
              required
              value={officerId}
              onChange={(event) => {
                setOfficerId(event.target.value);
                setError(undefined);
              }}
              options={officers.map((officer) => ({
                value: officer.id,
                label: `${officer.fullName} · ${officer.title}`,
              }))}
              placeholder={
                officers.length === 0
                  ? "Đơn vị chưa có cán bộ đang hoạt động"
                  : "Chọn cán bộ"
              }
              hint="Chỉ hiển thị cán bộ xử lý đang hoạt động thuộc đơn vị đã chọn."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="assign-priority"
                label="Mức ưu tiên"
                required
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as ReportPriority)
                }
                options={REPORT_PRIORITIES.map((item) => ({
                  value: item,
                  label: `${REPORT_PRIORITY_META[item].label} · ${REPORT_PRIORITY_META[item].slaDays} ngày`,
                }))}
              />

              <Field id="assign-due" label="Thời hạn xử lý" required>
                <input
                  id="assign-due"
                  type="date"
                  value={dueAt}
                  onChange={(event) => setDueAt(event.target.value)}
                  className="h-12 w-full rounded-control border border-outline/40 bg-surface px-3.5 text-body text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </Field>
            </div>

            <TextareaField
              id="assign-note"
              label="Ghi chú phân công"
              optional
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={600}
              hint={`${note.length}/600`}
            />
          </>
        ) : (
          <TextareaField
            id="action-note"
            label={
              action === "reject"
                ? "Lý do không tiếp nhận"
                : action === "request_info"
                  ? "Nội dung cần bổ sung"
                  : action === "resolve"
                    ? "Kết quả xử lý"
                    : action === "return"
                      ? "Lý do trả lại"
                      : "Ghi chú"
            }
            required={
              action === "reject" ||
              action === "request_info" ||
              action === "resolve" ||
              action === "return"
            }
            optional={
              action !== "reject" &&
              action !== "request_info" &&
              action !== "resolve" &&
              action !== "return"
            }
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              if (error) setError(undefined);
            }}
            rows={action === "resolve" ? 5 : 4}
            maxLength={action === "request_info" || action === "reject" ? 800 : 2000}
            hint={
              action === "approve"
                ? "Nhận xét được lưu cùng kết quả phê duyệt."
                : `${note.length}/${action === "request_info" || action === "reject" ? 800 : 2000}`
            }
            error={error}
          />
        )}

        {meta.confirm && action !== "assign" && (
          <Notice tone={meta.tone === "danger" ? "warning" : "info"}>
            {meta.tone === "danger"
              ? "Hành động này được ghi vào nhật ký và không thể hoàn tác."
              : "Kết quả sẽ được ghi nhận và gửi thông báo tới các bên liên quan."}
          </Notice>
        )}

        {error && action === "assign" && (
          <Notice tone="error" title="Chưa thể thực hiện">
            {error}
          </Notice>
        )}
      </form>
    </Dialog>
  );
}
