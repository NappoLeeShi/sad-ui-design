import type { Metadata } from "next";

import { AdminUnits } from "@/components/admin/AdminUnits";

export const metadata: Metadata = {
  title: "Quản lý đơn vị",
};

export default function AdminUnitsPage() {
  return <AdminUnits />;
}
