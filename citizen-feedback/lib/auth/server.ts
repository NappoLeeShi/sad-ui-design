import { cookies } from "next/headers";

import { seedUsers } from "@/lib/mock/seed";
import {
  decodeMockSessionCookie,
  MOCK_SESSION_COOKIE,
} from "@/lib/mock/session-cookie";
import type { MockSessionV2, UserAccount } from "@/lib/types/domain";

/**
 * Server-side session hint. The layout uses it to choose the shell and to
 * block direct navigation when the cookie is missing. The proxy already
 * enforces role prefixes; this is the second layer that keeps the server tree
 * from rendering without a session.
 */
export async function getServerSession(): Promise<MockSessionV2 | null> {
  const store = await cookies();
  return decodeMockSessionCookie(store.get(MOCK_SESSION_COOKIE)?.value);
}

export function resolveServerUser(
  session: MockSessionV2 | null,
): UserAccount | null {
  if (!session) return null;
  const user = seedUsers().find(
    (item) =>
      item.id === session.userId &&
      item.role === session.role &&
      item.active,
  );
  return user ?? null;
}
