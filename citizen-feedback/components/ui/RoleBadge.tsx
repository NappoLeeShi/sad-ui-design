import { ROLE_LABELS } from "@/lib/report-status";
import type { UserRole } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";

const ROLE_CLASSES: Record<UserRole, string> = {
  citizen: "border-outline/25 bg-surface-variant text-on-surface/70",
  intake: "border-primary/20 bg-primary-container text-on-primary-container",
  processing:
    "border-secondary/20 bg-secondary-container text-on-secondary-container",
  supervisor: "border-outline/30 bg-surface text-on-surface/75",
  admin: "border-on-surface/20 bg-on-surface text-surface",
};

export interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-caption font-medium",
        ROLE_CLASSES[role],
        className,
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}
