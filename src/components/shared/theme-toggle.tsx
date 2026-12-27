"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function ThemeToggle({ inline = false }: { inline?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";
  const hasInlineSlot = pathname === "/" || pathname === "/dashboard" ||
    (/^\/(doctor|clinic|hospital|online-doctor)\/[^/]+/.test(pathname) && !pathname.includes("/dashbaord"));
  if (inline !== hasInlineSlot) return null;
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  const position = inline ? "size-10 shrink-0 rounded-lg" : "fixed bottom-6 left-4 z-[60] size-11 rounded-full";

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`flex items-center justify-center border border-line bg-surface text-ink shadow-lg transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${position}`}
    >
      {isDark ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
      <span className="sr-only">{label}</span>
    </button>
  );
}
