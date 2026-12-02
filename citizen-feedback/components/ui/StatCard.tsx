import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "attention" | "success" | "danger";
  className?: string;
}

const TONE_ICON_CLASSES = {
  default: "bg-primary-container text-primary",
  attention: "bg-primary-container text-primary",
  success: "bg-primary text-on-primary",
  danger: "bg-error-container text-on-error-container",
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-card border border-outline/20 bg-surface p-4",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-label leading-5 text-on-surface/60">{label}</p>
        {Icon && (
          <span
            aria-hidden
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-full",
              TONE_ICON_CLASSES[tone],
            )}
          >
            <Icon strokeWidth={1.6} className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-3 text-[1.75rem] font-semibold leading-8 tabular-nums tracking-tight text-on-surface">
        {value}
      </p>
      {hint && (
        <p className="mt-1.5 text-caption leading-5 text-on-surface/55">
          {hint}
        </p>
      )}
    </div>
  );
}
