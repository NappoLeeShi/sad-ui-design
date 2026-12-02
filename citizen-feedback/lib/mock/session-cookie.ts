import type { MockSessionV2 } from "@/lib/types/domain";
import type { UserRole } from "@/lib/types/report";

/**
 * The mock session is mirrored into a cookie because the proxy runs on the
 * server, where `localStorage` does not exist. The cookie is a routing hint
 * only: it is readable by the client and is not a security mechanism.
 */
export const MOCK_SESSION_COOKIE = "sad_session";

const MOCK_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const ROLES: UserRole[] = [
  "citizen",
  "intake",
  "processing",
  "supervisor",
  "admin",
];

export function isValidMockSession(value: unknown): value is MockSessionV2 {
  if (!value || typeof value !== "object") return false;

  const session = value as Partial<MockSessionV2>;
  return (
    typeof session.userId === "string" &&
    session.userId.startsWith("usr-") &&
    typeof session.role === "string" &&
    ROLES.includes(session.role as UserRole) &&
    typeof session.signedInAt === "string" &&
    !Number.isNaN(Date.parse(session.signedInAt))
  );
}

export function encodeMockSessionCookie(session: MockSessionV2): string {
  return encodeURIComponent(JSON.stringify(session));
}

export function decodeMockSessionCookie(
  value: string | undefined,
): MockSessionV2 | null {
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(value));
    return isValidMockSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function hasDocument(): boolean {
  return typeof document !== "undefined";
}

export function readMockSessionCookie(): MockSessionV2 | null {
  if (!hasDocument()) return null;

  const prefix = `${MOCK_SESSION_COOKIE}=`;
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix));

  if (!match) return null;

  return decodeMockSessionCookie(match.slice(prefix.length));
}

export function writeMockSessionCookie(session: MockSessionV2): boolean {
  if (!hasDocument()) return false;

  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";

    document.cookie = `${MOCK_SESSION_COOKIE}=${encodeMockSessionCookie(
      session,
    )}; Path=/; Max-Age=${MOCK_SESSION_MAX_AGE}; SameSite=Lax${secure}`;

    return readMockSessionCookie()?.signedInAt === session.signedInAt;
  } catch {
    return false;
  }
}

export function clearMockSessionCookie(): void {
  if (!hasDocument()) return;

  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";

    document.cookie = `${MOCK_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  } catch {
    // Cookie storage unavailable — nothing to clean up.
  }
}
