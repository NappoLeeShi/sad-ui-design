import type { Metadata } from "next";

import { AccountView } from "@/components/shared/AccountView";

export const metadata: Metadata = {
  title: "Tài khoản",
};

export default function AccountPage() {
  return <AccountView />;
}
