"use client";

import { Search, X } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils/cn";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Tìm kiếm",
  label = "Tìm kiếm",
  className,
}: SearchInputProps) {
  const id = useId();

  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden
        strokeWidth={1.6}
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-on-surface/45"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-control border border-outline/35 bg-surface pl-9 pr-9 text-body text-on-surface transition-colors placeholder:text-on-surface/40 hover:border-outline/55 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Xóa tìm kiếm"
          className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-on-surface/50 transition-colors hover:bg-on-surface/6 hover:text-on-surface"
        >
          <X aria-hidden strokeWidth={1.6} className="size-4" />
        </button>
      )}
    </div>
  );
}
