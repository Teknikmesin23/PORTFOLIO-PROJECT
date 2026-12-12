import { type MouseEvent } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '@/src/context/PreferencesContext';

interface ThemeToggleButtonProps {
  theme: ThemeMode;
  onToggle: (e?: MouseEvent<HTMLElement>) => void;
  ariaLabel: string;
  label?: string;
  variant?: 'circle' | 'square' | 'drawer';
  testId?: string;
  className?: string;
}

export default function ThemeToggleButton({
  theme,
  onToggle,
  ariaLabel,
  label,
  variant = 'circle',
  testId,
  className = ''
}: ThemeToggleButtonProps) {
  const reduceMotion = useReducedMotion();
  const isDark = theme === 'dark';

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.36, ease: [0.22, 1, 0.36, 1] as const };

  const icon = (
    <LazyMotion features={domAnimation}>
      <span className="relative grid h-4 w-4 place-items-center overflow-hidden" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <m.span
              key="sun"
              className="grid place-items-center text-[var(--accent)]"
              initial={reduceMotion ? false : { rotate: -70, scale: 0.45, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={reduceMotion ? undefined : { rotate: 70, scale: 0.45, opacity: 0 }}
              transition={transition}
            >
              <Sun className="h-[15px] w-[15px]" strokeWidth={2.1} />
            </m.span>
          ) : (
            <m.span
              key="moon"
              className="grid place-items-center"
              initial={reduceMotion ? false : { rotate: 70, scale: 0.45, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={reduceMotion ? undefined : { rotate: -70, scale: 0.45, opacity: 0 }}
              transition={transition}
            >
              <Moon className="h-[15px] w-[15px]" strokeWidth={2.1} />
            </m.span>
          )}
        </AnimatePresence>
      </span>
    </LazyMotion>
  );

  if (variant === 'drawer') {
    return (
      <button
        type="button"
        data-testid={testId}
        onClick={(e) => onToggle(e)}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-[6px] border border-[#FAF6EE]/18 bg-[#221D1A] px-3 text-[12px] font-medium whitespace-nowrap text-[#FAF6EE] transition-colors duration-150 hover:border-[#FAF6EE]/38 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A3C] sm:gap-2 sm:text-[12.5px] ${className}`}
      >
        {icon}
        {label && <span>{label}</span>}
      </button>
    );
  }

  const shapeClass =
    variant === 'square'
      ? 'h-[36px] w-[36px] rounded-[2px]'
      : 'h-[38px] w-[38px] rounded-full';

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={(e) => onToggle(e)}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={`group relative grid shrink-0 place-items-center border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-ink)] transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] ${shapeClass} ${className}`}
    >
      {icon}
    </button>
  );
}
