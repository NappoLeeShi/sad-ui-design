import type { Metadata } from "next";

import { StaffReportsPage } from "@/components/staff/StaffReportsPage";

export const metadata: Metadata = {
  title: "Tất cả báo cáo",
};

export default function SupervisorReportsPage() {
  return <StaffReportsPage role="supervisor" />;
}
