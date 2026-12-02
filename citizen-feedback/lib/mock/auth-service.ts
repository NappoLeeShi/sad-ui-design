import type { MockSessionV2 } from "@/lib/types/domain";
import type { UserAccount } from "@/lib/types/domain";

import {
  clearMockSessionCookie,
  isValidMockSession,
  readMockSessionCookie,
  writeMockSessionCookie,
} from "./session-cookie";
import {
  getStore,
  findUser,
} from "./store";
import {
  readStoredJson,
  removeStoredItem,
  STORAGE_KEYS,
  writeStoredJson,
} from "./storage";

export interface SignInResult {
  ok: boolean;
  error?: string;
  user?: UserAccount;
  session?: MockSessionV2;
  persisted?: boolean;
}

/**
 * Mock sign-in. Credentials are checked against the demo store kept in the
 * browser; nothing is sent to a server and no password hashing is claimed.
 */
export function signIn(username: string, password: string): SignInResult {
  const trimmedUsername = username.trim();

  if (!trimmedUsername) {
    return { ok: false, error: "Vui lòng nhập tên đăng nhập." };
  }
  if (!password) {
    return { ok: false, error: "Vui lòng nhập mật khẩu." };
  }

  const store = getStore();
  const user = store.users.find(
    (item) =>
      item.username.toLowerCase() === trimmedUsername.toLowerCase(),
  );

  if (!user || user.password !== password) {
    return { ok: false, error: "Tên đăng nhập hoặc mật khẩu không đúng." };
  }
  if (!user.active) {
    return {
      ok: false,
      error: "Tài khoản đã bị khóa. Liên hệ quản trị hệ thống để mở lại.",
    };
  }

  const session: MockSessionV2 = {
    userId: user.id,
    role: user.role,
    signedInAt: new Date().toISOString(),
  };

  if (!writeMockSessionCookie(session)) {
    removeStoredItem(STORAGE_KEYS.session);
    return {
      ok: false,
      error:
        "Trình duyệt đang chặn cookie nên không thể duy trì phiên đăng nhập.",
    };
  }

  return {
    ok: true,
    user,
    session,
    persisted: writeStoredJson(STORAGE_KEYS.session, session),
  };
}

/**
 * Reads the mock session. `localStorage` is the source of truth on the
 * client; the cookie mirrors it for the server-side guard.
 */
export function getSession(): MockSessionV2 | null {
  const stored: unknown = readStoredJson<MockSessionV2>(STORAGE_KEYS.session);
  const cookieSession = readMockSessionCookie();
  const store = getStore();

  if (isValidMockSession(stored)) {
    const user = findUser(store, stored.userId);
    if (!user || !user.active || user.role !== stored.role) {
      removeStoredItem(STORAGE_KEYS.session);
      clearMockSessionCookie();
      return null;
    }
    if (!cookieSession && !writeMockSessionCookie(stored)) {
      return null;
    }
    return stored;
  }

  if (cookieSession) {
    const user = findUser(store, cookieSession.userId);
    if (!user || !user.active || user.role !== cookieSession.role) {
      clearMockSessionCookie();
      return null;
    }
    writeStoredJson(STORAGE_KEYS.session, cookieSession);
    return cookieSession;
  }

  if (stored) removeStoredItem(STORAGE_KEYS.session);
  return null;
}

export function getCurrentUser(): UserAccount | null {
  const session = getSession();
  if (!session) return null;
  return findUser(getStore(), session.userId) ?? null;
}

export function signOut(): void {
  removeStoredItem(STORAGE_KEYS.session);
  clearMockSessionCookie();
}

export function isSignedIn(): boolean {
  return getSession() !== null;
}
