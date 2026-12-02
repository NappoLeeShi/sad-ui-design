import { ROLE_HOME } from "@/lib/report-status";
import type { UserRole } from "@/lib/types/report";

const ROLE_PREFIXES: Array<{ prefix: string; role: UserRole }> = [
  { prefix: "/intake", role: "intake" },
  { prefix: "/processing", role: "processing" },
  { prefix: "/supervisor", role: "supervisor" },
  { prefix: "/admin", role: "admin" },
  { prefix: "/home", role: "citizen" },
  { prefix: "/feedback", role: "citizen" },
  { prefix: "/lookup", role: "citizen" },
  { prefix: "/reports", role: "citizen" },
];

const SHARED_PREFIXES = ["/account", "/notifications"];

/** Staff-only shared screens: report workspace is visible to every staff role. */
const STAFF_PREFIXES = ["/workspace"];

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function roleHome(role: UserRole): string {
  return ROLE_HOME[role];
}

export function canRoleAccessPath(
  role: UserRole,
  pathname: string,
): boolean {
  if (pathname === "/login" || pathname === "/") return true;

  if (SHARED_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))) {
    return true;
  }

  if (STAFF_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))) {
    return role !== "citizen";
  }

  const restricted = ROLE_PREFIXES.find(({ prefix }) =>
    matchesPrefix(pathname, prefix),
  );

  if (restricted) return restricted.role === role;

  // Unknown paths are allowed through so Next can render `not-found`.
  return true;
}

/** Keeps a `?next=` target only when it belongs to the signed-in role. */
export function safeNextPath(
  role: UserRole,
  next: string | null | undefined,
): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  ) {
    return roleHome(role);
  }

  const pathname = next.split("?")[0];
  if (!canRoleAccessPath(role, pathname)) return roleHome(role);
  if (pathname === "/login") return roleHome(role);

  return next;
}
