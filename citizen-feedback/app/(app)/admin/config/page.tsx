import type { Metadata } from "next";

import { AdminConfig } from "@/components/admin/AdminConfig";

export const metadata: Metadata = {
  title: "Cấu hình hệ thống",
};

export default function AdminConfigPage() {
  return <AdminConfig />;
}
