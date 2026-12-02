import type { Metadata } from "next";

import { RoleDashboard } from "@/components/staff/RoleDashboard";

export const metadata: Metadata = {
  title: "Xử lý - Tổng quan",
};

export default function ProcessingDashboardPage() {
  return <RoleDashboard role="processing" />;
}
