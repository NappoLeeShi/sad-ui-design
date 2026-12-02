import type { Metadata } from "next";

import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Quản trị - Tổng quan",
};

export default function AdminHomePage() {
  return <AdminDashboard />;
}
