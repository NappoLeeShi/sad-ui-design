import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type ChartTone = "primary" | "secondary" | "tertiary" | "muted" | "danger";

const TONE_COLOR: Record<ChartTone, string> = {
  primary: "var(--md-primary)",
  secondary: "var(--md-secondary)",
  tertiary: "var(--md-tertiary)",
  muted: "var(--md-outline)",
  danger: "var(--md-error)",
};

export interface ChartDatum {
  label: string;
  value: number;
  tone?: ChartTone;
}

export function ChartCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-card border border-outline/20 bg-surface p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-section font-semibold text-on-surface">{title}</h2>
          {description && (
            <p className="mt-1 text-caption leading-5 text-on-surface/55">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function BarChart({
  data,
  emptyLabel = "Chưa có dữ liệu",
  valueSuffix = "",
}: {
  data: ChartDatum[];
  emptyLabel?: string;
  valueSuffix?: string;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));

  if (data.every((item) => item.value === 0)) {
    return (
      <p className="py-6 text-center text-label text-on-surface/45">
        {emptyLabel}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {data.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-label text-on-surface/70">{item.label}</span>
            <span className="text-label font-semibold tabular-nums text-on-surface">
              {item.value}
              {valueSuffix}
            </span>
          </div>
          <div
            className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-variant"
            role="presentation"
          >
            <div
              className="h-full rounded-full transition-[width]"
              style={{
                width: `${Math.round((item.value / max) * 100)}%`,
                backgroundColor: TONE_COLOR[item.tone ?? "primary"],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DonutChart({
  data,
  centerLabel,
  centerValue,
  emptyLabel = "Chưa có dữ liệu",
}: {
  data: ChartDatum[];
  centerLabel: string;
  centerValue: ReactNode;
  emptyLabel?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <p className="py-6 text-center text-label text-on-surface/45">
        {emptyLabel}
      </p>
    );
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = data
    .filter((item) => item.value > 0)
    .reduce<Array<{ item: ChartDatum; length: number; offset: number }>>(
      (accumulator, item) => {
        const previous = accumulator.at(-1);
        const offset = previous ? previous.offset + previous.length : 0;
        return [
          ...accumulator,
          { item, length: (item.value / total) * circumference, offset },
        ];
      },
      [],
    );

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative size-[136px] shrink-0">
        <svg
          viewBox="0 0 128 128"
          role="img"
          aria-label={`${centerLabel}: ${data
            .map((item) => `${item.label} ${item.value}`)
            .join(", ")}`}
          className="size-full -rotate-90"
        >
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--md-surface-variant)"
            strokeWidth="14"
          />
          {segments.map(({ item, length, offset }) => (
            <circle
              key={item.label}
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={TONE_COLOR[item.tone ?? "primary"]}
              strokeWidth="14"
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[1.5rem] font-semibold leading-7 tabular-nums text-on-surface">
            {centerValue}
          </span>
          <span className="max-w-[5.5rem] text-caption leading-4 text-on-surface/50">
            {centerLabel}
          </span>
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-2">
        {data.map((item) => (
          <li
            key={item.label}
            className="flex items-center justify-between gap-2 text-label"
          >
            <span className="flex min-w-0 items-center gap-2 text-on-surface/65">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-[0.2rem]"
                style={{
                  backgroundColor: TONE_COLOR[item.tone ?? "primary"],
                }}
              />
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-on-surface">
              {item.value}
              <span className="ml-1 font-normal text-caption text-on-surface/45">
                {Math.round((item.value / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrendBars({
  data,
  emptyLabel = "Chưa có dữ liệu",
}: {
  data: ChartDatum[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));

  if (data.every((item) => item.value === 0)) {
    return (
      <p className="py-6 text-center text-label text-on-surface/45">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div>
      <div className="flex h-32 items-end gap-2">
        {data.map((item) => (
          <div
            key={item.label}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
          >
            <span className="text-caption font-semibold tabular-nums text-on-surface/60">
              {item.value}
            </span>
            <div
              className="w-full rounded-t-[0.35rem]"
              style={{
                height: `${Math.max(6, (item.value / max) * 100)}%`,
                backgroundColor: TONE_COLOR[item.tone ?? "primary"],
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 border-t border-outline/15 pt-2">
        {data.map((item) => (
          <span
            key={item.label}
            className="min-w-0 flex-1 truncate text-center text-caption text-on-surface/50"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
