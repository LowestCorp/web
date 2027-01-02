"use client"

import Link from "next/link"
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
  variant?: "primary" | "glass"
  size?: "md" | "sm"
  href?: string
  className?: string
  children: ReactNode
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement> & ButtonHTMLAttributes<HTMLButtonElement>, "href">

export const pill = (variant: "primary" | "glass" = "primary", size: "md" | "sm" = "md", className?: string) =>
  cn("ui-btn", variant === "primary" ? "ui-btn-primary" : "ui-btn-glass", size === "sm" && "ui-btn-sm", className)

/** Pill button. `href` makes it a link (external ones open a new tab). */
export function PillButton({ variant, size, href, className, children, ...rest }: Props) {
  const cls = pill(variant, size, className)
  if (!href) return <button type="button" className={cls} {...rest}>{children}</button>
  if (href.startsWith("http"))
    return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>{children}</a>
  return <Link href={href} className={cls} {...rest}>{children}</Link>
}
