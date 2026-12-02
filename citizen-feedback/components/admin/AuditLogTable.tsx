import { FileText } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";
import { auditActionLabel, auditActorLabel, AUDIT_TARGET_LABELS } from "@/lib/audit";
import type { AuditLogEntry } from "@/lib/types/domain";
import { formatDateTime } from "@/lib/utils/format";

export function AuditLogTable({
  entries,
  compact = false,
}: {
  entries: AuditLogEntry[];
  compact?: boolean;
}) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="Chưa có bản ghi"
        description="Các thao tác quan trọng sẽ được ghi nhận tại đây."
      />
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto rounded-card border border-outline/20 bg-surface md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-outline/20 bg-surface-variant/60 text-caption uppercase tracking-[0.08em] text-on-surface/50">
              <th scope="col" className="px-4 py-3 font-semibold">
                Thời điểm
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Hành động
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Người thực hiện
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Đối tượng
              </th>
              {!compact && (
                <th scope="col" className="px-4 py-3 font-semibold">
                  Thay đổi
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/12">
            {entries.map((entry) => (
              <tr key={entry.id} className="align-top">
                <td className="whitespace-nowrap px-4 py-3 text-caption tabular-nums text-on-surface/60">
                  {formatDateTime(entry.at)}
                </td>
                <td className="px-4 py-3">
                  <p className="text-label font-medium text-on-surface">
                    {auditActionLabel(entry.action)}
                  </p>
                  <p className="text-caption text-on-surface/45">
                    {AUDIT_TARGET_LABELS[entry.targetType]}
                  </p>
                </td>
                <td className="px-4 py-3 text-label text-on-surface/70">
                  {auditActorLabel(entry)}
                </td>
                <td className="max-w-[16rem] px-4 py-3">
                  <p className="truncate text-label text-on-surface">
                    {entry.targetLabel ?? "—"}
                  </p>
                  {entry.note && (
                    <p className="mt-0.5 line-clamp-1 text-caption text-on-surface/50">
                      {entry.note}
                    </p>
                  )}
                </td>
                {!compact && (
                  <td className="px-4 py-3 text-caption text-on-surface/55">
                    {entry.fromValue || entry.toValue
                      ? `${entry.fromValue ?? "—"} → ${entry.toValue ?? "—"}`
                      : "—"}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-2 md:hidden">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="rounded-card border border-outline/20 bg-surface p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-label font-semibold text-on-surface">
                {auditActionLabel(entry.action)}
              </p>
              <p className="shrink-0 text-caption tabular-nums text-on-surface/45">
                {formatDateTime(entry.at)}
              </p>
            </div>
            <p className="mt-0.5 text-caption text-on-surface/50">
              {AUDIT_TARGET_LABELS[entry.targetType]} ·{" "}
              {entry.targetLabel ?? "—"}
            </p>
            <p className="mt-1 text-caption text-on-surface/55">
              {auditActorLabel(entry)}
            </p>
            {!compact && entry.note && (
              <p className="mt-1 line-clamp-2 text-caption text-on-surface/50">
                {entry.note}
              </p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
