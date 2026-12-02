"use client";

import { ScrollText } from "lucide-react";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeading } from "@/components/ui/PageHeading";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { useAppStore } from "@/lib/mock/use-app-store";
import {
  auditActionLabel,
  auditActorLabel,
  AUDIT_TARGET_LABELS,
} from "@/lib/audit";
import type { AuditLogEntry } from "@/lib/types/domain";

import { AuditLogTable } from "./AuditLogTable";

const TARGET_TYPES: Array<AuditLogEntry["targetType"]> = [
  "report",
  "user",
  "unit",
  "settings",
  "system",
];

const PAGE_SIZE = 20;

export function AdminAudit() {
  const { store, loading } = useAppStore();
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState<AuditLogEntry["targetType"] | "all">(
    "all",
  );
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!store) return [];
    const needle = query.trim().toLowerCase();

    return store.auditLogs
      .filter((entry) => target === "all" || entry.targetType === target)
      .filter((entry) => {
        if (!needle) return true;
        return (
          auditActionLabel(entry.action).toLowerCase().includes(needle) ||
          auditActorLabel(entry).toLowerCase().includes(needle) ||
          (entry.targetLabel ?? "").toLowerCase().includes(needle) ||
          (entry.note ?? "").toLowerCase().includes(needle) ||
          (entry.targetId ?? "").toLowerCase().includes(needle)
        );
      });
  }, [store, query, target]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function applyQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function applyTarget(value: AuditLogEntry["targetType"] | "all") {
    setTarget(value);
    setPage(1);
  }

  if (loading || !store) {
    return <LoadingState label="Đang tải nhật ký" />;
  }

  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow="Quản trị"
        title="Nhật ký hoạt động"
        description="Bản ghi các thao tác quan trọng của mọi vai trò: gửi báo cáo, chuyển trạng thái, phân công và thay đổi cấu hình."
        actions={
          <div className="flex items-center gap-2 rounded-control border border-outline/25 bg-surface px-3 py-2 text-caption text-on-surface/60">
            <ScrollText
              aria-hidden
              strokeWidth={1.5}
              className="size-4 text-primary"
            />
            {store.auditLogs.length} bản ghi
          </div>
        }
      />

      <div className="rounded-card border border-outline/20 bg-surface p-3.5">
        <SearchInput
          value={query}
          onChange={applyQuery}
          placeholder="Tìm theo hành động, người thực hiện, mã báo cáo hoặc ghi chú"
          label="Tìm nhật ký"
        />
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyTarget("all")}
              aria-pressed={target === "all"}
              className={
                target === "all"
                  ? "rounded-full border border-primary bg-primary-container px-3 py-1.5 text-caption font-semibold text-primary"
                  : "rounded-full border border-outline/25 bg-surface px-3 py-1.5 text-caption text-on-surface/60 hover:border-primary/35"
              }
            >
              Tất cả
            </button>
            {TARGET_TYPES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => applyTarget(item)}
                aria-pressed={target === item}
                className={
                  target === item
                    ? "rounded-full border border-primary bg-primary-container px-3 py-1.5 text-caption font-semibold text-primary"
                    : "rounded-full border border-outline/25 bg-surface px-3 py-1.5 text-caption text-on-surface/60 hover:border-primary/35"
                }
              >
                {AUDIT_TARGET_LABELS[item]}
              </button>
            ))}
          </div>
          <p className="text-caption text-on-surface/50">
            {filtered.length} kết quả
          </p>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="Không có bản ghi phù hợp"
          description="Thử xóa từ khóa hoặc chọn đối tượng khác."
        />
      ) : (
        <>
          <AuditLogTable entries={visible} />
          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
