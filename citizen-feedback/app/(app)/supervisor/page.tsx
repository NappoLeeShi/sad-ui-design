import type { Metadata } from "next";

import { RoleDashboard } from "@/components/staff/RoleDashboard";

export const metadata: Metadata = {
  title: "Giám sát - Tổng quan",
};

export default function SupervisorDashboardPage() {
  return <RoleDashboard role="supervisor" />;
}
