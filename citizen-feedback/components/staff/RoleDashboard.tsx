"use client";

import {
  Activity,
  AlarmClock,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileWarning,
  Inbox,
  Send,
  ShieldCheck,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { buttonClasses } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeading } from "@/components/ui/PageHeading";
import { StatCard } from "@/components/ui/StatCard";
import { reportsForUser } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import {
  REPORT_PRIORITIES,
  REPORT_PRIORITY_META,
  REPORT_STATUSES,
  REPORT_STATUS_META,
  ROLE_LABELS,
} from "@/lib/report-status";
import type { ReportRecord, UserRole } from "@/lib/types/report";
import { isOverdue } from "@/lib/workflow";

import {
  BarChart,
  ChartCard,
  DonutChart,
  TrendBars,
  type ChartDatum,
  type ChartTone,
} from "./Charts";
import { StaffReportTable } from "./StaffReportTable";

type DashboardRole = Exclude<UserRole, "citizen" | "admin">;

const COPY: Record<
  DashboardRole,
  { eyebrow: string; title: string; description: string; action: string }
> = {
  intake: {
    eyebrow: "Không gian tiếp nhận",
    title: "Tổng quan tiếp nhận",
    description:
      "Kiểm tra báo cáo mới, tiếp nhận hoặc từ chối và phân công đơn vị xử lý.",
    action: "Mở hàng đợi tiếp nhận",
  },
  processing: {
    eyebrow: "Không gian xử lý",
    title: "Việc của tôi",
    description:
      "Theo dõi hồ sơ được phân công, thời hạn xử lý và kết quả đã gửi.",
    action: "Xem tất cả việc được giao",
  },
  supervisor: {
    eyebrow: "Không gian giám sát",
    title: "Tổng quan giám sát",
    description:
      "Theo dõi tiến độ toàn hệ thống, phê duyệt kết quả và kiểm tra hiệu suất xử lý.",
    action: "Xem tất cả báo cáo",
  },
};

function toneForStatus(status: keyof typeof REPORT_STATUS_META): ChartTone {
  switch (REPORT_STATUS_META[status].tone) {
    case "accent":
      return "secondary";
    case "attention":
      return "primary";
    case "warning":
      return "tertiary";
    case "complete":
      return "primary";
    case "danger":
      return "danger";
    default:
      return "muted";
  }
}

function countSince(reports: ReportRecord[], days: number): number {
  const from = Date.now() - days * 86_400_000;
  return reports.filter(
    (report) =>
      report.status === "completed" &&
      new Date(report.statusUpdatedAt).getTime() >= from,
  ).length;
}

function weekTrend(reports: ReportRecord[]): ChartDatum[] {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    date.setHours(0, 0, 0, 0);
    return date;
  });

  return days.map((date) => {
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const value = reports.filter((report) => {
      const at = new Date(report.submittedAt).getTime();
      return at >= date.getTime() && at < next.getTime();
    }).length;
    return {
      label: new Intl.DateTimeFormat("vi-VN", { weekday: "short" }).format(
        date,
      ),
      value,
      tone: "primary" as const,
    };
  });
}

function priorityData(reports: ReportRecord[]): ChartDatum[] {
  return REPORT_PRIORITIES.slice()
    .reverse()
    .map((priority) => ({
      label: REPORT_PRIORITY_META[priority].label,
      value: reports.filter((report) => report.priority === priority).length,
      tone:
        priority === "urgent"
          ? ("danger" as const)
          : priority === "high"
            ? ("primary" as const)
            : priority === "normal"
              ? ("secondary" as const)
              : ("muted" as const),
    }));
}

export function RoleDashboard({ role }: { role: DashboardRole }) {
  const { user } = useSession();
  const { store, loading } = useAppStore();

  const scoped = useMemo(
    () => (store ? reportsForUser(store, user) : []),
    [store, user],
  );

  const stats = useMemo(() => {
    const active = scoped.filter(
      (report) => report.status !== "completed" && report.status !== "rejected",
    );
    const overdue = active.filter((report) => isOverdue(report));

    if (role === "intake") {
      return [
        {
          label: "Chờ tiếp nhận",
          value: scoped.filter((report) => report.status === "submitted").length,
          hint: "Báo cáo mới cần kiểm tra",
          icon: Inbox,
          tone: "attention" as const,
        },
        {
          label: "Chờ phân công",
          value: scoped.filter((report) => report.status === "accepted").length,
          hint: "Đã tiếp nhận, chưa giao đơn vị",
          icon: Send,
          tone: "default" as const,
        },
        {
          label: "Quá hạn xử lý",
          value: overdue.length,
          hint: "Cần ưu tiên theo dõi",
          icon: AlarmClock,
          tone: "danger" as const,
        },
        {
          label: "Hoàn thành 30 ngày",
          value: countSince(scoped, 30),
          hint: "Kết quả đã được phê duyệt",
          icon: CheckCircle2,
          tone: "success" as const,
        },
      ];
    }

    if (role === "processing") {
      return [
        {
          label: "Chờ bắt đầu",
          value: scoped.filter((report) => report.status === "assigned").length,
          hint: "Việc mới được phân công",
          icon: ClipboardList,
          tone: "attention" as const,
        },
        {
          label: "Đang xử lý",
          value: scoped.filter((report) => report.status === "processing").length,
          hint: "Hồ sơ đang thực hiện",
          icon: Activity,
          tone: "default" as const,
        },
        {
          label: "Chờ người dân bổ sung",
          value: scoped.filter((report) => report.status === "info_requested")
            .length,
          hint: "Tạm dừng chờ phản hồi",
          icon: Timer,
          tone: "default" as const,
        },
        {
          label: "Quá hạn xử lý",
          value: overdue.length,
          hint: "Trong số việc đang mở",
          icon: FileWarning,
          tone: "danger" as const,
        },
      ];
    }

    const completed = scoped.filter((report) => report.status === "completed");
    const onTime = completed.filter(
      (report) =>
        !report.dueAt ||
        new Date(report.statusUpdatedAt).getTime() <=
          new Date(report.dueAt).getTime(),
    ).length;

    return [
      {
        label: "Chờ phê duyệt",
        value: scoped.filter((report) => report.status === "resolved").length,
        hint: "Kết quả đơn vị đã gửi",
        icon: ShieldCheck,
        tone: "attention" as const,
      },
      {
        label: "Hoàn thành 30 ngày",
        value: countSince(scoped, 30),
        hint: "Đã phê duyệt và công bố",
        icon: CheckCircle2,
        tone: "success" as const,
      },
      {
        label: "Đúng hạn",
        value:
          completed.length === 0
            ? "—"
            : `${Math.round((onTime / completed.length) * 100)}%`,
        hint: `${onTime}/${completed.length} hồ sơ hoàn thành`,
        icon: Clock,
        tone: "default" as const,
      },
      {
        label: "Quá hạn xử lý",
        value: overdue.length,
        hint: "Hồ sơ đang mở",
        icon: AlarmClock,
        tone: "danger" as const,
      },
    ];
  }, [role, scoped]);

  const statusData = useMemo(
    () =>
      REPORT_STATUSES.map((status) => ({
        label: REPORT_STATUS_META[status].label,
        value: scoped.filter((report) => report.status === status).length,
        tone: toneForStatus(status),
      })),
    [scoped],
  );

  const queue = useMemo(() => {
    if (role === "intake") {
      return [...scoped]
        .filter((report) => report.status === "submitted")
        .sort(
          (a, b) =>
            new Date(a.submittedAt).getTime() -
            new Date(b.submittedAt).getTime(),
        )
        .slice(0, 6);
    }
    if (role === "processing") {
      return [...scoped]
        .filter((report) =>
          ["assigned", "processing", "info_requested"].includes(report.status),
        )
        .sort(
          (a, b) =>
            (a.dueAt ? new Date(a.dueAt).getTime() : Infinity) -
            (b.dueAt ? new Date(b.dueAt).getTime() : Infinity),
        )
        .slice(0, 6);
    }
    return [...scoped]
      .filter((report) => report.status === "resolved")
      .sort(
        (a, b) =>
          new Date(a.statusUpdatedAt).getTime() -
          new Date(b.statusUpdatedAt).getTime(),
      )
      .slice(0, 6);
  }, [role, scoped]);

  if (loading) {
    return <LoadingState label="Đang tổng hợp số liệu" />;
  }

  if (!store) return null;

  const copy = COPY[role];
  const listHref = `${role === "supervisor" ? "/supervisor" : `/${role}`}/reports`;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <Link href={listHref} className={buttonClasses()}>
            {copy.action}
            <ArrowRight aria-hidden strokeWidth={1.6} className="size-4" />
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            hint={stat.hint}
            icon={stat.icon}
            tone={stat.tone}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Phân bố theo trạng thái"
          description={`Toàn bộ hồ sơ trong phạm vi ${ROLE_LABELS[user.role].toLowerCase()}.`}
        >
          <DonutChart
            data={statusData}
            centerLabel="hồ sơ"
            centerValue={scoped.length}
          />
        </ChartCard>

        <ChartCard
          title="Báo cáo tiếp nhận 7 ngày"
          description="Số báo cáo mới theo ngày, tính đến hôm nay."
        >
          <TrendBars data={weekTrend(scoped)} />
        </ChartCard>

        <ChartCard
          title="Phân bố theo mức ưu tiên"
          description="Ưu tiên được suy ra từ loại sự việc khi gửi báo cáo."
        >
          <BarChart data={priorityData(scoped)} />
        </ChartCard>

        <ChartCard
          title="Khối lượng theo đơn vị"
          description="Số hồ sơ đang được giao cho từng đơn vị xử lý."
        >
          <BarChart
            data={store.units.map((unit) => ({
              label: unit.shortName,
              value: scoped.filter(
                (report) => report.assignedUnitId === unit.id,
              ).length,
              tone: "secondary" as const,
            }))}
            emptyLabel="Chưa có hồ sơ được phân công"
          />
        </ChartCard>
      </div>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-section font-semibold text-on-surface">
              {role === "intake"
                ? "Chờ tiếp nhận lâu nhất"
                : role === "processing"
                  ? "Hồ sơ đến hạn gần nhất"
                  : "Kết quả chờ phê duyệt"}
            </h2>
            <p className="mt-0.5 text-caption text-on-surface/55">
              {role === "intake"
                ? "Ưu tiên xử lý theo thứ tự thời gian gửi."
                : role === "processing"
                  ? "Sắp xếp theo hạn xử lý tăng dần."
                  : "Sắp xếp theo thời điểm gửi kết quả."}
            </p>
          </div>
          <Link
            href={listHref}
            className="hidden shrink-0 text-label font-medium text-primary hover:underline sm:inline"
          >
            Xem tất cả
          </Link>
        </div>

        <StaffReportTable
          store={store}
          reports={queue}
          emptyTitle="Không có hồ sơ cần xử lý"
          emptyDescription="Hiện tại không có báo cáo nào trong nhóm này."
        />
      </section>
    </div>
  );
}
