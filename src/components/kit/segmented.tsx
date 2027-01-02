"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Segmented switch with a sliding thumb; columns are equal width. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  const index = Math.max(0, options.findIndex(o => o.value === value))
  return (
    <div role="group" aria-label={label} className={cn("ui-seg", className)}>
      <span
        aria-hidden
        className="ui-seg-thumb"
        style={{ width: `calc((100% - 6px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
