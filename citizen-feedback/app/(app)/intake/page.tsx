import type { Metadata } from "next";

import { RoleDashboard } from "@/components/staff/RoleDashboard";

export const metadata: Metadata = {
  title: "Tiếp nhận - Tổng quan",
};

export default function IntakeDashboardPage() {
  return <RoleDashboard role="intake" />;
}
