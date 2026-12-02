import { REPORT_PRIORITY_META } from "@/lib/report-status";
import type { ReportPriority } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";

const TONE_CLASSES = {
  neutral: "border-outline/25 bg-surface-variant text-on-surface/65",
  accent:
    "border-secondary/20 bg-secondary-container text-on-secondary-container",
  attention:
    "border-primary/20 bg-primary-container text-on-primary-container",
  warning: "border-error/20 bg-error-container/70 text-on-error-container",
  complete: "border-primary bg-primary text-on-primary",
  danger: "border-error/35 bg-error-container text-on-error-container",
} as const;

export interface PriorityBadgeProps {
  priority: ReportPriority;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const meta = REPORT_PRIORITY_META[priority];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-caption font-medium",
        TONE_CLASSES[meta.tone],
        className,
      )}
    >
      <span aria-hidden className="size-1 rounded-full bg-current opacity-80" />
      {meta.shortLabel}
    </span>
  );
}
