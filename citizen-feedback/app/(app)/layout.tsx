import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { resolveServerUser, getServerSession } from "@/lib/auth/server";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { RoleShell } from "@/components/layout/RoleShell";

/**
 * The signed-in shell reads the mock session cookie on every request, so this
 * segment cannot be prerendered as a static shell. Blocking is acceptable for
 * the local prototype and keeps the server-side role guard simple.
 */
export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  const user = resolveServerUser(session);

  if (!session || !user) {
    redirect("/login");
  }

  return (
    <SessionProvider
      key={session.userId}
      initialSession={session}
      initialUser={user}
    >
      <RoleShell>{children}</RoleShell>
    </SessionProvider>
  );
}
