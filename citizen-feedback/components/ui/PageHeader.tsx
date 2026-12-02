"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export interface PageHeaderProps {
  title: string;
  backHref?: string;
  backLabel?: string;
  /**
   * Entry screens such as Login have no in-app parent, so they render the
   * title without a back control.
   */
  showBack?: boolean;
  /**
   * Prefer browser history when there is one. Set to `false` when the parent
   * must stay stable even if the page was opened through a direct URL.
   */
  historyBack?: boolean;
  action?: ReactNode;
}

export function PageHeader({
  title,
  backHref = "/",
  backLabel = "Quay lại",
  showBack = true,
  historyBack = true,
  action,
}: PageHeaderProps) {
  const router = useRouter();

  function handleBack() {
    const historyIndex =
      (window.history.state as { idx?: number } | null)?.idx ?? 0;

    if (historyBack && historyIndex > 0) {
      router.back();
    } else {
      router.push(backHref);
    }
  }

  return (
    <div className="mb-5 flex items-center gap-2">
      {showBack && (
        <button
          type="button"
          onClick={handleBack}
          aria-label={backLabel}
          className="grid size-10 shrink-0 place-items-center rounded-control border border-outline/20 bg-surface text-on-surface/70 transition-colors hover:bg-surface-variant hover:text-on-surface focus-visible:outline-primary"
        >
          <ArrowLeft aria-hidden strokeWidth={1.5} className="size-5" />
        </button>
      )}
      <h1 className="min-w-0 flex-1 truncate text-title font-semibold tracking-tight text-on-surface">
        {title}
      </h1>
      {action}
    </div>
  );
}
