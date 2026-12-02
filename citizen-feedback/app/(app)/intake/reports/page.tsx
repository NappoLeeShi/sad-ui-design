import type { Metadata } from "next";

import { StaffReportsPage } from "@/components/staff/StaffReportsPage";

export const metadata: Metadata = {
  title: "Hàng đợi tiếp nhận",
};

export default function IntakeReportsPage() {
  return <StaffReportsPage role="intake" />;
}
