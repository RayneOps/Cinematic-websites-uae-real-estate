import { cn } from "@/lib/utils";
import type { ReactNode, HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "outlined";
  padding?: "none" | "sm" | "md" | "lg";
}

export const Card = ({
  className,
  variant = "default",
  padding = "md",
  children,
  ...rest
}: CardProps) => {
  const baseStyles = "rounded-xl transition-shadow";
  const variantStyles = {
    default: "bg-surface border border-border",
    elevated: "bg-surface shadow-window border border-border",
    outlined: "bg-transparent border-2 border-border-strong",
  };
  const paddingStyles = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={cn(baseStyles, variantStyles[variant], paddingStyles[padding], className)}
      {...rest}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) => (
  <div className={cn("mb-4", className)} {...rest}>
    {children}
  </div>
);

export const CardTitle = ({ className, children, ...rest }: HTMLAttributes<HTMLHeadingElement> & { children: ReactNode }) => (
  <h3 className={cn("text-lg font-semibold text-fg", className)} {...rest}>
    {children}
  </h3>
);

export const CardDescription = ({ className, children, ...rest }: HTMLAttributes<HTMLParagraphElement> & { children: ReactNode }) => (
  <p className={cn("mt-1 text-sm text-fg-muted", className)} {...rest}>
    {children}
  </p>
);

export const CardContent = ({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) => (
  <div className={cn(className)} {...rest}>
    {children}
  </div>
);

export const CardFooter = ({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) => (
  <div className={cn("mt-4 pt-4 border-t border-border flex items-center gap-2", className)} {...rest}>
    {children}
  </div>
);