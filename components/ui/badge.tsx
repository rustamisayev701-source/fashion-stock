import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[var(--bg-active-nav)] text-[var(--accent-gold)] border border-[var(--border-active)]",
        success: "bg-[var(--accent-green-bg)] text-[var(--accent-green)]",
        warning: "bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]",
        info: "bg-[var(--accent-blue-bg)] text-[var(--accent-blue)]",
        danger: "bg-[var(--accent-red-bg)] text-[var(--accent-red)]",
        muted: "border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
