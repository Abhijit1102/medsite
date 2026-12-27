import * as React from "react";
import { cn } from "@/lib/utils/cn";

const control = "w-full min-w-0 rounded-[min(var(--radius),0.75rem)] border border-line bg-surface px-3 text-base text-ink placeholder:text-muted-foreground/70 aria-invalid:border-green-700 disabled:opacity-60";

export const Input = ({ className, ...p }: React.ComponentProps<"input">) => <input className={cn(control, "h-11", className)} {...p} />;
export const Textarea = ({ className, ...p }: React.ComponentProps<"textarea">) => <textarea className={cn(control, "py-2", className)} {...p} />;
export const Select = ({ className, ...p }: React.ComponentProps<"select">) => <select className={cn(control, "h-11", className)} {...p} />;

export function Field({ label, error, children, className }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block min-w-0 text-sm font-medium", className)}>
      <span className="mb-1 block">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-sm font-normal text-green-800 dark:text-green-300">{error}</span>}
    </label>
  );
}
