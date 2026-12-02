"use client";

import { useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeading } from "@/components/ui/PageHeading";
import { reportsForUser } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import type { ReportStatus, UserRole } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";

import { StaffReportQueue } from "./StaffReportQueue";

type ScopeRole = Extract<UserRole, "intake" | "processing" | "supervisor">;

const COPY: Record<
  ScopeRole,
  { eyebrow: string; title: string; description: string; emptyTitle: string }
> = {
  intake: {
    eyebrow: "Tiếp nhận",
    title: "Hàng đợi tiếp nhận",
    description:
      "Toàn bộ báo cáo do người dân gửi lên. Tiếp nhận, từ chối hoặc phân công đơn vị xử lý.",
    emptyTitle: "Hàng đợi đang trống",
  },
  processing: {
    eyebrow: "Xử lý",
    title: "Việc được giao",
    description:
      "Chỉ hiển thị các báo cáo được phân công cho bạn. Mở hồ sơ để bắt đầu, yêu cầu bổ sung hoặc gửi kết quả.",
    emptyTitle: "Bạn chưa được phân công báo cáo nào",
  },
  supervisor: {
    eyebrow: "Giám sát",
    title: "Tất cả báo cáo",
    description:
      "Theo dõi toàn bộ hồ sơ, phê duyệt kết quả đã gửi và kiểm tra tiến độ theo đơn vị.",
    emptyTitle: "Chưa có báo cáo",
  },
};

type TabKey = "all" | "submitted" | "accepted" | "resolved";

const INTAKE_TABS: Array<{ key: TabKey; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "submitted", label: "Chờ tiếp nhận" },
  { key: "accepted", label: "Chờ phân công" },
  { key: "resolved", label: "Chờ phê duyệt" },
];

export function StaffReportsPage({ role }: { role: ScopeRole }) {
  const { user } = useSession();
  const { store, loading } = useAppStore();
  const [tab, setTab] = useState<TabKey>("all");

  if (loading || !store) {
    return <LoadingState label="Đang tải danh sách báo cáo" />;
  }

  const reports = reportsForUser(store, user);
  const copy = COPY[role];
  const lockedStatus: ReportStatus | undefined =
    role === "intake" && tab !== "all" ? tab : undefined;

  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      {role === "intake" && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-control border border-outline/20 bg-surface-variant/60 p-1">
          {INTAKE_TABS.map((item) => {
            const count =
              item.key === "all"
                ? reports.length
                : reports.filter((report) => report.status === item.key).length;
            const active = tab === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                aria-pressed={active}
                className={cn(
                  "rounded-[0.55rem] px-3 py-2 text-label font-medium transition-colors",
                  active
                    ? "bg-surface text-primary shadow-sm"
                    : "text-on-surface/55 hover:text-on-surface",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "ml-1.5 rounded-full px-1.5 py-0.5 text-caption tabular-nums",
                    active
                      ? "bg-primary-container text-primary"
                      : "bg-surface text-on-surface/50",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <StaffReportQueue
        key={lockedStatus ?? "all"}
        store={store}
        loading={false}
        reports={reports}
        pageSize={store.settings.pageSize}
        lockedStatus={lockedStatus}
        defaultSort={role === "intake" && tab === "submitted" ? "newest" : "updated"}
        emptyTitle={copy.emptyTitle}
        emptyDescription={
          role === "processing"
            ? "Khi cán bộ tiếp nhận phân công, hồ sơ sẽ xuất hiện tại đây."
            : "Chưa có báo cáo nào khớp với bộ lọc hiện tại."
        }
      />
    </div>
  );
}
