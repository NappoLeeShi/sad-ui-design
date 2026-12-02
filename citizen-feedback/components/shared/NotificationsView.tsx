"use client";

import {
  Bell,
  CheckCheck,
  CircleCheck,
  CircleX,
  Clock,
  Inbox,
  Info,
  MessageSquareText,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeading } from "@/components/ui/PageHeading";
import {
  markAllNotificationsRead,
  markNotificationRead,
  notificationsFor,
} from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import type { NotificationKind } from "@/lib/types/domain";
import type { UserRole } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";
import { formatDateTime } from "@/lib/utils/format";

const KIND_META: Record<
  NotificationKind,
  { icon: typeof Bell; tone: string; label: string }
> = {
  submitted: {
    icon: Inbox,
    tone: "bg-primary-container text-primary",
    label: "Tiếp nhận",
  },
  accepted: {
    icon: CircleCheck,
    tone: "bg-primary-container text-primary",
    label: "Đã tiếp nhận",
  },
  rejected: {
    icon: CircleX,
    tone: "bg-error-container text-on-error-container",
    label: "Không tiếp nhận",
  },
  assigned: {
    icon: Send,
    tone: "bg-secondary-container text-on-secondary-container",
    label: "Phân công",
  },
  processing: {
    icon: Clock,
    tone: "bg-primary-container text-primary",
    label: "Đang xử lý",
  },
  info_requested: {
    icon: MessageSquareText,
    tone: "bg-error-container text-on-error-container",
    label: "Cần bổ sung",
  },
  info_provided: {
    icon: MessageSquareText,
    tone: "bg-secondary-container text-on-secondary-container",
    label: "Đã bổ sung",
  },
  resolved: {
    icon: CircleCheck,
    tone: "bg-primary-container text-primary",
    label: "Chờ phê duyệt",
  },
  completed: {
    icon: CircleCheck,
    tone: "bg-primary text-on-primary",
    label: "Hoàn thành",
  },
  returned: {
    icon: CircleX,
    tone: "bg-error-container text-on-error-container",
    label: "Trả lại",
  },
  system: {
    icon: Info,
    tone: "bg-surface-variant text-on-surface/60",
    label: "Hệ thống",
  },
};

function reportHref(reportId: string, category: string, role: UserRole) {
  if (role === "citizen") {
    return `/reports/${category}/history/${reportId}`;
  }
  return `/workspace/${reportId}`;
}

export function NotificationsView() {
  const { user } = useSession();
  const { store, loading } = useAppStore();
  const [tab, setTab] = useState<"all" | "unread">("all");

  const notifications = useMemo(
    () => (store ? notificationsFor(store, user.id) : []),
    [store, user.id],
  );

  const unreadCount = notifications.filter((item) => !item.readAt).length;
  const visible = notifications.filter(
    (item) => tab === "all" || !item.readAt,
  );

  if (loading) {
    return <LoadingState label="Đang tải thông báo" />;
  }

  return (
    <div
      className={cn(
        "space-y-5",
        user.role === "citizen" && "px-5 py-6",
      )}
    >
      <PageHeading
        eyebrow="Hộp thư"
        title="Thông báo"
        description="Các cập nhật về báo cáo được gửi tới đúng vai trò đang đăng nhập."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => markAllNotificationsRead(user.id)}
            disabled={unreadCount === 0}
          >
            <CheckCheck aria-hidden strokeWidth={1.6} className="size-4" />
            Đánh dấu đã đọc
          </Button>
        }
      />

      <div className="flex items-center gap-1 rounded-control border border-outline/25 bg-surface-variant/50 p-1">
        {(
          [
            { key: "all", label: `Tất cả (${notifications.length})` },
            { key: "unread", label: `Chưa đọc (${unreadCount})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            aria-pressed={tab === item.key}
            className={cn(
              "flex-1 rounded-[0.55rem] px-3 py-2 text-label font-medium transition-colors",
              tab === item.key
                ? "bg-surface text-primary shadow-sm"
                : "text-on-surface/55 hover:text-on-surface",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={tab === "unread" ? "Không còn thông báo mới" : "Chưa có thông báo"}
          description={
            tab === "unread"
              ? "Bạn đã đọc toàn bộ thông báo hiện có."
              : "Khi báo cáo thay đổi trạng thái, thông báo sẽ xuất hiện tại đây."
          }
        />
      ) : (
        <ul className="space-y-2">
          {visible.map((item) => {
            const meta = KIND_META[item.kind];
            const Icon = meta.icon;
            const report = item.reportId
              ? store?.reports.find((entry) => entry.id === item.reportId)
              : undefined;
            const href =
              item.reportId && report
                ? reportHref(item.reportId, report.category, user.role)
                : undefined;

            const content = (
              <>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full",
                    meta.tone,
                  )}
                >
                  <Icon strokeWidth={1.6} className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "min-w-0 text-body leading-5",
                        item.readAt
                          ? "font-medium text-on-surface/75"
                          : "font-semibold text-on-surface",
                      )}
                    >
                      {item.title}
                    </span>
                    {!item.readAt && (
                      <span
                        aria-label="Chưa đọc"
                        className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                      />
                    )}
                  </span>
                  <span className="mt-0.5 block line-clamp-2 text-label leading-5 text-on-surface/60">
                    {item.message}
                  </span>
                  <span className="mt-1 block text-caption text-on-surface/45">
                    {meta.label} · {formatDateTime(item.createdAt)}
                  </span>
                </span>
              </>
            );

            return (
              <li key={item.id}>
                {href ? (
                  <Link
                    href={href}
                    onClick={() => markNotificationRead(item.id, user.id)}
                    className={cn(
                      "flex items-start gap-3 rounded-card border p-3.5 transition-colors hover:border-primary/35 hover:bg-primary/2",
                      item.readAt
                        ? "border-outline/20 bg-surface"
                        : "border-primary/25 bg-primary-container/25",
                    )}
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    className={cn(
                      "flex items-start gap-3 rounded-card border p-3.5",
                      item.readAt
                        ? "border-outline/20 bg-surface"
                        : "border-primary/25 bg-primary-container/25",
                    )}
                  >
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
