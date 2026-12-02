"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils/cn";

export interface PaginationProps {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  className,
}: PaginationProps) {
  if (total === 0) return null;

  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label="Phân trang"
      className={cn(
        "flex flex-col gap-3 border-t border-outline/20 pt-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-caption tabular-nums text-on-surface/55">
        Hiển thị {first}–{last} trong {total} kết quả
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Trang trước"
          className="grid size-9 place-items-center rounded-control border border-outline/30 bg-surface text-on-surface transition-colors hover:bg-surface-variant disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft aria-hidden strokeWidth={1.6} className="size-4" />
        </button>

        {Array.from({ length: pageCount }, (_, index) => index + 1).map(
          (item) => (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              aria-label={`Trang ${item}`}
              className={cn(
                "grid size-9 place-items-center rounded-control border text-label tabular-nums transition-colors",
                item === page
                  ? "border-primary bg-primary text-on-primary"
                  : "border-outline/30 bg-surface text-on-surface/70 hover:bg-surface-variant",
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Trang sau"
          className="grid size-9 place-items-center rounded-control border border-outline/30 bg-surface text-on-surface transition-colors hover:bg-surface-variant disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight aria-hidden strokeWidth={1.6} className="size-4" />
        </button>
      </div>
    </nav>
  );
}
