"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getCurrentUser, signOut as signOutMock } from "@/lib/mock/auth-service";
import type { MockSessionV2, UserAccount } from "@/lib/types/domain";

interface SessionContextValue {
  user: UserAccount;
  session: MockSessionV2;
  signOut: () => void;
  refreshUser: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export interface SessionProviderProps {
  initialSession: MockSessionV2;
  initialUser: UserAccount;
  children: ReactNode;
}

export function SessionProvider({
  initialSession,
  initialUser,
  children,
}: SessionProviderProps) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);

  const refreshUser = useCallback(() => {
    const current = getCurrentUser();
    if (!current) {
      signOutMock();
      router.replace("/login");
      router.refresh();
      return;
    }
    setUser(current);
  }, [router]);

  const signOut = useCallback(() => {
    signOutMock();
    router.replace("/login");
    router.refresh();
  }, [router]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      session: initialSession,
      signOut,
      refreshUser,
    }),
    [initialSession, refreshUser, signOut, user],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside SessionProvider");
  }
  return context;
}
