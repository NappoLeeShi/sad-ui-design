import { cn } from "@/lib/utils/cn";

export interface BrandMarkProps {
  className?: string;
  inverse?: boolean;
}

/**
 * A small, ownable mark: a case-file speech bubble. It borrows the public
 * service red from the design tokens but no VNeID logo or wordmark.
 */
export function BrandMark({ className, inverse = false }: BrandMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-[0.65rem]",
        inverse ? "bg-on-primary text-primary" : "bg-primary text-on-primary",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5">
        <path
          d="M5 5.5h11.5A2.5 2.5 0 0 1 19 8v6.5a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3v-3H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M7 9h7M7 12h5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export interface BrandProps {
  compact?: boolean;
  inverse?: boolean;
  className?: string;
}

export function Brand({ compact = false, inverse = false, className }: BrandProps) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <BrandMark inverse={inverse} />
      {!compact && (
        <span className="min-w-0">
          <span
            className={cn(
              "block text-[1.0625rem] font-semibold leading-5 tracking-[0.08em]",
              inverse ? "text-on-primary" : "text-on-surface",
            )}
          >
            SAD
          </span>
          <span
            className={cn(
              "mt-0.5 block truncate text-[0.6875rem] leading-3",
              inverse ? "text-on-primary/75" : "text-on-surface/55",
            )}
          >
            Cổng Góp ý &amp; Phản ánh
          </span>
        </span>
      )}
    </span>
  );
}
