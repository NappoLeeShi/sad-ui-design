import type { Metadata } from "next";

import { StaffReportsPage } from "@/components/staff/StaffReportsPage";

export const metadata: Metadata = {
  title: "Việc được giao",
};

export default function ProcessingReportsPage() {
  return <StaffReportsPage role="processing" />;
}
