import { cn } from "@/lib/utils";
import type { InputHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from "react";

export const Input = Object.assign(
  ((props: InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) => {
    const { className, label, error, id, ...rest } = props;
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-fg mb-1.5">
            {label}
          </label>
        )}
        <input
          id={inputId}
          className={cn(
            "w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder-fg-subtle",
            "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft",
            "disabled:bg-bg disabled:cursor-not-allowed",
            "transition-colors",
            error && "border-error focus:border-error focus:ring-error-soft",
            className
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...rest}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-sm text-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }) as ForwardRefExoticComponent<InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> & { label?: string; error?: string }>,
  { displayName: "Input" }
);