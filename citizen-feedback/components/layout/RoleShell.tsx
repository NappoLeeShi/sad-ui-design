"use client";

import type { ReactNode } from "react";

import { useSession } from "@/components/providers/SessionProvider";

import { CitizenShell } from "./CitizenShell";
import { StaffShell } from "./StaffShell";

export function RoleShell({ children }: { children: ReactNode }) {
  const { user } = useSession();

  if (user.role === "citizen") {
    return <CitizenShell>{children}</CitizenShell>;
  }

  return <StaffShell>{children}</StaffShell>;
}
