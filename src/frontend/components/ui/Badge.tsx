import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "error" | "info" | "neutral";
  size?: "sm" | "md";
}

export const Badge = ({ className, variant = "default", size = "md", children, ...rest }: BadgeProps) => {
  const baseStyles = "inline-flex items-center font-medium rounded-full";
  const variantStyles = {
    default: "bg-accent-soft text-accent-text border border-accent-soft-border",
    success: "bg-success-soft text-success border border-success-soft",
    warning: "bg-warning-soft text-warning border border-warning-soft",
    error: "bg-error-soft text-error border border-error-soft",
    info: "bg-human-soft text-human-text border border-human-border",
    neutral: "bg-border-strong text-fg-muted border border-border",
  };
  const sizeStyles = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm",
  };

  return (
    <span className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)} {...rest}>
      {children}
    </span>
  );
};