"use client";

import type { ReactNode } from "react";

import { StaffShell } from "./StaffShell";

export function RoleShell({ children }: { children: ReactNode }) {
  return <StaffShell>{children}</StaffShell>;
}
