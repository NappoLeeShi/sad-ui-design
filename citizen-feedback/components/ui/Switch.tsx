"use client";

import { cn } from "@/lib/utils/cn";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  className,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40",
        checked
          ? "border-primary bg-primary"
          : "border-outline/40 bg-surface-variant",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "block size-4 rounded-full bg-surface shadow-sm transition-transform",
          checked ? "translate-x-[1.45rem] bg-on-primary" : "translate-x-1",
        )}
      />
    </button>
  );
}
