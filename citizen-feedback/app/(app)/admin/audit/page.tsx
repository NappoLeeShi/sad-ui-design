import type { Metadata } from "next";

import { AdminAudit } from "@/components/admin/AdminAudit";

export const metadata: Metadata = {
  title: "Nhật ký hoạt động",
};

export default function AdminAuditPage() {
  return <AdminAudit />;
}
