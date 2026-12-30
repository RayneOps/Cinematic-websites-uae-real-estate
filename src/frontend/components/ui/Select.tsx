import { cn } from "@/lib/utils";
import type { SelectHTMLAttributes, ForwardRefExoticComponent, RefAttributes } from "react";

interface SelectOption {
  value: string;
  label: string;
}

export const Select = Object.assign(
  ((props: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string; options: SelectOption[] }) => {
    const { className, label, error, options, id, children, ...rest } = props;
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-fg mb-1.5">
            {label}
          </label>
        )}
        <select
          id={selectId}
          className={cn(
            "w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-fg",
            "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft",
            "disabled:bg-bg disabled:cursor-not-allowed",
            "transition-colors",
            error && "border-error focus:border-error focus:ring-error-soft",
            className
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${selectId}-error` : undefined}
          {...rest}
        >
          {children}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <p id={`${selectId}-error`} className="mt-1.5 text-sm text-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }) as ForwardRefExoticComponent<SelectHTMLAttributes<HTMLSelectElement> & RefAttributes<HTMLSelectElement> & { label?: string; error?: string; options: SelectOption[] }>,
  { displayName: "Select" }
);