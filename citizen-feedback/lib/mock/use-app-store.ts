"use client";

import { useCallback, useSyncExternalStore } from "react";

import type { AppStore } from "@/lib/types/domain";

import { getStore, subscribeToStore } from "./store";

export interface UseAppStoreResult {
  store: AppStore | null;
  loading: boolean;
}

/**
 * Subscribes to the unified mock store.
 *
 * The server snapshot is `null`; the client snapshot is the cached store from
 * `localStorage`. React re-reads the snapshot after hydration and after every
 * storage or in-tab mutation, so persisted data never causes a hydration
 * mismatch.
 */
export function useAppStore(): UseAppStoreResult {
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeToStore(onStoreChange),
    [],
  );
  const getSnapshot = useCallback(() => getStore(), []);
  const getServerSnapshot = useCallback(() => null, []);

  const store = useSyncExternalStore<AppStore | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return { store, loading: store === null };
}
