import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function PageHero({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("border-b border-border bg-surface/50", className)}>
      <div className="container-page py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-fg tracking-tight balance-text">
              {title}
            </h1>
            {description && (
              <p className="mt-2 text-lg text-fg-muted max-w-2xl">{description}</p>
            )}
          </div>
          <div className="flex items-center gap-3 mt-4 sm:mt-0">
            {action}
            {children}
          </div>
        </div>
      </div>
    </header>
  );
}