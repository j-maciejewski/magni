"use client";

import { cn } from "@/lib/utils";

export function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="bg-muted inline-flex rounded-lg p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "text-muted-foreground rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
            option.value === value && "bg-foreground text-background shadow-sm",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
