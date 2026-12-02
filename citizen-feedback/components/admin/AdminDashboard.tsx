"use client";

import {
  ArrowRight,
  Building2,
  ClipboardList,
  FileClock,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import { LoadingState } from "@/components/ui/LoadingState";
import { PageHeading } from "@/components/ui/PageHeading";
import { StatCard } from "@/components/ui/StatCard";
import { useAppStore } from "@/lib/mock/use-app-store";
import {
  REPORT_CATEGORIES,
  REPORT_CATEGORY_META,
} from "@/lib/report-catalog";
import {
  REPORT_STATUSES,
  REPORT_STATUS_META,
} from "@/lib/report-status";
import type { ReportStatus } from "@/lib/types/report";

import { AuditLogTable } from "./AuditLogTable";
import { BarChart, ChartCard, DonutChart, type ChartTone } from "../staff/Charts";

const QUICK_LINKS = [
  {
    href: "/admin/users",
    label: "Quản lý người dùng",
    description: "Khóa/mở tài khoản và điều chuyển đơn vị.",
    icon: Users,
  },
  {
    href: "/admin/units",
    label: "Quản lý đơn vị",
    description: "Thêm đơn vị xử lý và theo dõi trạng thái.",
    icon: Building2,
  },
  {
    href: "/admin/config",
    label: "Cấu hình hệ thống",
    description: "Danh mục tiếp nhận, ưu tiên và dữ liệu mẫu.",
    icon: Settings,
  },
  {
    href: "/admin/audit",
    label: "Nhật ký hoạt động",
    description: "Tra cứu thao tác của tất cả vai trò.",
    icon: FileClock,
  },
];

function statusTone(status: ReportStatus): ChartTone {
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

export function AdminDashboard() {
  const { store, loading } = useAppStore();

  if (loading || !store) {
    return <LoadingState label="Đang tải bảng điều khiển" />;
  }

  const reports = store.reports;
  const activeUsers = store.users.filter((user) => user.active).length;
  const activeUnits = store.units.filter((unit) => unit.active).length;
  const pendingApproval = reports.filter(
    (report) => report.status === "resolved",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Quản trị hệ thống"
        title="Tổng quan quản trị"
        description="Theo dõi cấu hình, tài khoản và nhật ký hoạt động của hệ thống mô phỏng."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tổng báo cáo"
          value={reports.length}
          hint="Toàn bộ dữ liệu mô phỏng"
          icon={ClipboardList}
          tone="default"
        />
        <StatCard
          label="Tài khoản hoạt động"
          value={`${activeUsers}/${store.users.length}`}
          hint="Bao gồm người dân và cán bộ"
          icon={Users}
          tone="success"
        />
        <StatCard
          label="Đơn vị hoạt động"
          value={`${activeUnits}/${store.units.length}`}
          hint="Đơn vị có thể nhận phân công"
          icon={Building2}
          tone="default"
        />
        <StatCard
          label="Chờ phê duyệt"
          value={pendingApproval}
          hint="Kết quả đang chờ giám sát"
          icon={ShieldCheck}
          tone="attention"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Phân bố trạng thái"
          description="Toàn bộ báo cáo trong hệ thống."
        >
          <DonutChart
            data={REPORT_STATUSES.map((status) => ({
              label: REPORT_STATUS_META[status].label,
              value: reports.filter((report) => report.status === status).length,
              tone: statusTone(status),
            }))}
            centerLabel="báo cáo"
            centerValue={reports.length}
          />
        </ChartCard>

        <ChartCard
          title="Phân bố theo danh mục"
          description="Danh mục đang bật có thể thay đổi trong Cấu hình."
        >
          <BarChart
            data={REPORT_CATEGORIES.map((category) => ({
              label: REPORT_CATEGORY_META[category].label,
              value: reports.filter((report) => report.category === category)
                .length,
              tone: "secondary" as const,
            }))}
          />
        </ChartCard>
      </div>

      <section className="space-y-3">
        <h2 className="text-section font-semibold text-on-surface">
          Quản trị nhanh
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-card border border-outline/20 bg-surface p-4 transition-colors hover:border-primary/35 hover:bg-primary/2"
              >
                <span className="grid size-9 place-items-center rounded-full bg-primary-container text-primary">
                  <Icon aria-hidden strokeWidth={1.6} className="size-4" />
                </span>
                <p className="mt-3 flex items-center gap-1 text-label font-semibold text-on-surface group-hover:text-primary">
                  {item.label}
                  <ArrowRight
                    aria-hidden
                    strokeWidth={1.6}
                    className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </p>
                <p className="mt-1 text-caption leading-5 text-on-surface/55">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-section font-semibold text-on-surface">
              Hoạt động gần đây
            </h2>
            <p className="mt-0.5 text-caption text-on-surface/55">
              8 bản ghi mới nhất trên toàn hệ thống.
            </p>
          </div>
          <Link
            href="/admin/audit"
            className="shrink-0 text-label font-medium text-primary hover:underline"
          >
            Xem nhật ký
          </Link>
        </div>
        <AuditLogTable entries={store.auditLogs.slice(0, 8)} compact />
      </section>
    </div>
  );
}
