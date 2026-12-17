"use client";

import type { MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import { usePreferences } from "@/src/context/PreferencesContext";
import { cn } from "@/src/lib/utils";

interface ThemeToggleProps {
  className?: string;
  isDark?: boolean;
  onToggle?: (e?: MouseEvent<HTMLElement>) => void;
  ariaLabel?: string;
  testId?: string;
  size?: "sm" | "md";
}

export function ThemeToggle({
  className,
  isDark: controlledIsDark,
  onToggle,
  ariaLabel,
  testId,
  size = "md",
}: ThemeToggleProps) {
  const { theme, toggleTheme, t } = usePreferences();
  const isDark = controlledIsDark ?? theme === "dark";
  const resolvedAriaLabel =
    ariaLabel ?? (isDark ? t.controls.lightMode : t.controls.darkMode);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (onToggle) {
      onToggle(e);
      return;
    }
    toggleTheme(e);
  };

  const sizeConfig =
    size === "sm"
      ? {
          track: "h-[36px] w-[66px] p-1",
          circle: "h-[26px] w-[26px]",
          slideRight: "translate-x-[30px]",
          slideLeft: "-translate-x-[30px]",
          icon: "h-[15px] w-[15px]",
        }
      : {
          track: "h-10 w-[74px] p-1",
          circle: "h-[30px] w-[30px]",
          slideRight: "translate-x-[34px]",
          slideLeft: "-translate-x-[34px]",
          icon: "h-4 w-4",
        };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={resolvedAriaLabel}
      title={resolvedAriaLabel}
      data-testid={testId}
      onClick={handleClick}
      className={cn(
        "flex shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2",
        sizeConfig.track,
        isDark
          ? "border border-zinc-800 bg-zinc-950"
          : "border border-zinc-200 bg-white",
        className
      )}
    >
      <span className="flex w-full items-center justify-between" aria-hidden="true">
        <span
          className={cn(
            "flex items-center justify-center rounded-full transition-transform duration-200 ease-out will-change-transform",
            sizeConfig.circle,
            isDark
              ? "translate-x-0 bg-zinc-800"
              : `${sizeConfig.slideRight} bg-gray-200`
          )}
        >
          {isDark ? (
            <Moon className={cn(sizeConfig.icon, "text-white")} strokeWidth={1.65} />
          ) : (
            <Sun className={cn(sizeConfig.icon, "text-gray-700")} strokeWidth={1.65} />
          )}
        </span>
        <span
          className={cn(
            "flex items-center justify-center rounded-full transition-transform duration-200 ease-out will-change-transform",
            sizeConfig.circle,
            isDark ? "bg-transparent" : sizeConfig.slideLeft
          )}
        >
          {isDark ? (
            <Sun className={cn(sizeConfig.icon, "text-gray-500")} strokeWidth={1.65} />
          ) : (
            <Moon className={cn(sizeConfig.icon, "text-black")} strokeWidth={1.65} />
          )}
        </span>
      </span>
    </button>
  );
}

export default ThemeToggle;
