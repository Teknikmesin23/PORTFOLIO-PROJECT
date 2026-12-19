"use client";
// Editorial interactive Timeline with smooth autonomous cycling & pointer physics

import {
  animate,
  type AnimationPlaybackControls,
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocale, useMessages } from "@/src/components/ui/timeline-utils/i18n";
import {
  capturePointer,
  releasePointer,
  TOUCH_GESTURE_CLASS,
} from "@/src/components/ui/timeline-utils/touch";
import { cn } from "@/src/lib/utils";
import { getNextTimelineIndex } from "@/src/utils/portfolio";

const GLIDE_SPRING = { stiffness: 120, damping: 24, mass: 1 };
const FLICK_MOMENTUM = 0.3;
const MAX_FLICK_EVENTS = 4;
const DRAG_THRESHOLD = 4;
const RUBBER_BAND = 0.3;
const SIDE_SCALE = 0.72;
const SIDE_DIM = 0.45;
const YEAR_PARALLAX = 0.85;
const YEAR_INSET = 0.42;
const CARD_CENTER = 0.5;

const GAP_TICKS = 5;
const GAP_TICK_SPAN = 0.7;
const TICK_SHORT = 0.13;
const TICK_TALL = 0.2;

export type TimelineEvent = {
  id: string;
  date: string | Date;
  title: string;
  media?: ReactNode;
  meta?: ReactNode;
};

export const timelineMessages = {
  label: "Timeline",
  hint: "Use the left and right arrow keys to move between events.",
};

export type TimelineMessages = typeof timelineMessages;

export interface TimelineProps {
  events: TimelineEvent[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  onActiveSelect?: (id: string) => void;
  itemWidth?: number;
  height?: number;
  years?: boolean;
  ruler?: boolean;
  cables?: boolean;
  autoPlay?: boolean;
  autoPlayIntervalMs?: number;
  formatDate?: (date: Date) => string;
  formatYear?: (date: Date) => string;
  "aria-label"?: string;
  labels?: Partial<TimelineMessages>;
  className?: string;
}

const MONTH = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

function toDate(date: string | Date) {
  return typeof date === "string" ? new Date(date) : date;
}

function defaultFormatYear(date: Date) {
  return `’${String(date.getUTCFullYear()).slice(-2)}`;
}

function defaultFormatDate(date: Date) {
  return `${MONTH.format(date)} ${date.getUTCFullYear()}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function cardX(o: number, { step, near }: Geometry) {
  const a = Math.abs(o);
  return Math.sign(o) * (a <= 1 ? a * near : near + (a - 1) * step);
}

function cardScale(o: number) {
  return 1 - (1 - SIDE_SCALE) * Math.min(Math.abs(o), 1);
}

type Geometry = {
  step: number;
  cardWidth: number;
  near: number;
  halfWidth: number;
};

function TimelineCard({
  scroll,
  index,
  geometry,
  event,
  dateLabel,
  active,
  onSelect,
  onKeyDown,
  onCardHoverChange,
  buttonRef,
}: {
  scroll: MotionValue<number>;
  index: number;
  geometry: Geometry;
  event: TimelineEvent;
  dateLabel: string;
  active: boolean;
  onSelect: (index: number) => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>, index: number) => void;
  onCardHoverChange: (hovered: boolean) => void;
  buttonRef: (node: HTMLButtonElement | null) => void;
}) {
  const id = useId();
  const { cardWidth } = geometry;
  const offset = useTransform(scroll, (s) => index - s);
  const x = useTransform(offset, (o) => cardX(o, geometry));
  const scale = useTransform(offset, cardScale);
  const zIndex = useTransform(
    offset,
    (o) => 100 - Math.round(Math.abs(o) * 10),
  );
  const veilOpacity = useTransform(
    offset,
    (o) => SIDE_DIM * Math.min(Math.abs(o), 1),
  );

  return (
    <motion.li
      data-slot="timeline-event"
      data-active={active || undefined}
      onMouseEnter={() => onCardHoverChange(true)}
      onMouseLeave={() => onCardHoverChange(false)}
      className="absolute left-1/2"
      style={{
        top: `${CARD_CENTER * 100}%`,
        x,
        scale,
        zIndex,
        width: cardWidth,
        marginLeft: -cardWidth / 2,
      }}
    >
      <div className="relative -translate-y-1/2">
        <div
          className={cn(
            "relative overflow-hidden rounded-[24px]",
            active
              ? "liquid-glass-card-accent"
              : "liquid-glass-card",
          )}
        >
          <div className="px-4 pt-3.5 pb-2.5">
            <p
              id={`${id}-date`}
              className={cn(
                "font-ea-mono text-[11px] tracking-[0.14em] uppercase tabular-nums",
                active ? "text-[#ff4829]" : "text-muted-foreground",
              )}
            >
              {dateLabel}
            </p>
            <h3
              id={`${id}-title`}
              className="mt-0.5 truncate font-semibold text-[16px] text-foreground tracking-tight"
            >
              {event.title}
            </h3>
          </div>
          <div className="px-2.5">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--border-line)] bg-[var(--bg-page)]">
              {event.media}
            </div>
          </div>
          {event.meta ? (
            <div className="flex items-center justify-between gap-2 px-4 py-3 text-muted-foreground text-xs tabular-nums">
              {event.meta}
            </div>
          ) : (
            <div className="h-2.5" />
          )}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[24px] bg-background"
            style={{ opacity: veilOpacity }}
          />
        </div>
        <button
          ref={buttonRef}
          type="button"
          tabIndex={active ? 0 : -1}
          aria-current={active ? "step" : undefined}
          aria-labelledby={`${id}-date ${id}-title`}
          onClick={() => onSelect(index)}
          onKeyDown={(e) => onKeyDown(e, index)}
          className="absolute inset-0 cursor-pointer rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-[#ff4829]"
        />
      </div>
    </motion.li>
  );
}

const CABLE_REACH = 0.8;
const CABLE_HOLD = 1;
const CABLE_FADE = 1.6;

function Cables({
  scroll,
  index,
  geometry,
  height,
}: {
  scroll: MotionValue<number>;
  index: number;
  geometry: Geometry;
  height: number;
}) {
  const { halfWidth, cardWidth } = geometry;
  const offset = useTransform(scroll, (s) => index - s);
  const reach = (o: number) => (cardWidth / 2) * cardScale(o) * CABLE_REACH;
  const left = useTransform(
    offset,
    (o) => halfWidth + cardX(o, geometry) - reach(o),
  );
  const right = useTransform(
    offset,
    (o) => halfWidth + cardX(o, geometry) + reach(o),
  );
  const opacity = useTransform(offset, (o) =>
    clamp((CABLE_FADE - Math.abs(o)) / (CABLE_FADE - CABLE_HOLD), 0, 1),
  );
  const y = height * CARD_CENTER;
  return (
    <motion.g style={{ opacity }}>
      <motion.line x1={halfWidth} y1={0} x2={left} y2={y} />
      <motion.line x1={halfWidth} y1={0} x2={right} y2={y} />
      <motion.line x1={halfWidth} y1={height} x2={left} y2={y} />
      <motion.line x1={halfWidth} y1={height} x2={right} y2={y} />
    </motion.g>
  );
}

function YearMark({
  scroll,
  position,
  step,
  label,
  fontSize,
}: {
  scroll: MotionValue<number>;
  position: number;
  step: number;
  label: string;
  fontSize: number;
}) {
  const x = useTransform(scroll, (s) => (position - s) * step * YEAR_PARALLAX);
  return (
    <motion.div
      aria-hidden="true"
      className="absolute left-1/2"
      style={{ x, top: fontSize * YEAR_INSET }}
    >
      <span
        className="font-ea-display block -translate-x-1/2 font-black text-foreground/[0.07] leading-none tracking-tighter tabular-nums"
        style={{ fontSize }}
      >
        {label}
      </span>
    </motion.div>
  );
}

function GapTicks({
  scroll,
  index,
  geometry,
  gap,
}: {
  scroll: MotionValue<number>;
  index: number;
  geometry: Geometry;
  gap: number;
}) {
  const { cardWidth } = geometry;
  const x = useTransform(scroll, (s) => {
    const o = index - s;
    const right = cardX(o, geometry) + (cardWidth * cardScale(o)) / 2;
    const left = cardX(o + 1, geometry) - (cardWidth * cardScale(o + 1)) / 2;
    return (right + left) / 2;
  });
  const spacing = (gap * GAP_TICK_SPAN) / (GAP_TICKS - 1);
  const middle = (GAP_TICKS - 1) / 2;
  return (
    <motion.div
      aria-hidden="true"
      className="absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center"
      style={{ x, top: `${CARD_CENTER * 100}%`, gap: spacing - 1 }}
    >
      {Array.from({ length: GAP_TICKS }, (_, i) => (
        <span
          key={i}
          className={cn(
            "block w-px rounded-full",
            i === middle ? "bg-[#ff4829]/65" : "bg-foreground/22",
          )}
          style={{
            height: cardWidth * (i === middle ? TICK_TALL : TICK_SHORT),
          }}
        />
      ))}
    </motion.div>
  );
}

export function Timeline({
  events,
  value,
  defaultValue,
  onValueChange,
  onActiveSelect,
  itemWidth = 340,
  height = 540,
  years = true,
  ruler = true,
  cables = true,
  autoPlay = true,
  autoPlayIntervalMs = 2800,
  formatDate,
  formatYear = defaultFormatYear,
  "aria-label": ariaLabel,
  labels,
  className,
}: TimelineProps) {
  const reduce = useReducedMotion() ?? false;
  const t = useMessages("timeline", timelineMessages, labels);
  const { locale } = useLocale();
  const formatDateLabel = useMemo(() => {
    if (formatDate) return formatDate;
    if (!locale) return defaultFormatDate;
    const format = new Intl.DateTimeFormat(locale, {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    return (date: Date) => format.format(date);
  }, [formatDate, locale]);
  const hintId = useId();
  const count = events.length;
  const last = Math.max(0, count - 1);

  const [innerValue, setInnerValue] = useState(defaultValue ?? events[0]?.id);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [docHidden, setDocHidden] = useState(
    typeof document !== "undefined" ? document.hidden : false,
  );
  const activeId = value ?? innerValue;
  const found = events.findIndex((e) => e.id === activeId);
  const activeIndex = found === -1 ? 0 : found;

  const stageRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stageWidth = width || 800;
  const cardWidth = Math.min(
    itemWidth,
    stageWidth * (stageWidth < 640 ? 0.64 : 0.36),
  );
  const gap = clamp(cardWidth * 0.22, 40, 72);
  const geometry: Geometry = {
    step: cardWidth * SIDE_SCALE + gap,
    cardWidth,
    near: (cardWidth * (1 + SIDE_SCALE)) / 2 + gap,
    halfWidth: stageWidth / 2,
  };
  const { step } = geometry;

  const scroll = useMotionValue(activeIndex);
  const glideRef = useRef<AnimationPlaybackControls | null>(null);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const latest = useRef({ events, activeIndex, onValueChange, step, last });
  useLayoutEffect(() => {
    latest.current = { events, activeIndex, onValueChange, step, last };
  });

  const commit = useCallback((index: number) => {
    const { events, activeIndex, onValueChange } = latest.current;
    const event = events[index];
    if (!event || index === activeIndex) return;
    latest.current.activeIndex = index;
    setInnerValue(event.id);
    onValueChange?.(event.id);
  }, []);

  const glidingRef = useRef(false);

  useEffect(
    () =>
      scroll.on("change", (v) => {
        if (glidingRef.current) return;
        commit(clamp(Math.round(v), 0, latest.current.last));
      }),
    [scroll, commit],
  );

  const stopGlide = useCallback(() => {
    glidingRef.current = false;
    glideRef.current?.stop();
    glideRef.current = null;
  }, []);

  const glideTo = useCallback(
    (to: number, velocity = scroll.getVelocity()) => {
      stopGlide();
      commit(to);
      if (reduce) {
        scroll.set(to);
        return;
      }
      glidingRef.current = true;
      glideRef.current = animate(scroll, to, {
        type: "spring",
        ...GLIDE_SPRING,
        velocity,
        restDelta: 0.001,
        onComplete: () => {
          glidingRef.current = false;
          glideRef.current = null;
        },
      });
    },
    [scroll, stopGlide, commit, reduce],
  );

  const settle = useCallback(
    (velocity: number) => {
      const projected =
        scroll.get() +
        clamp(velocity * FLICK_MOMENTUM, -MAX_FLICK_EVENTS, MAX_FLICK_EVENTS);
      glideTo(clamp(Math.round(projected), 0, latest.current.last), velocity);
    },
    [scroll, glideTo],
  );

  const draggingRef = useRef(false);
  useEffect(() => {
    if (draggingRef.current || glidingRef.current) return;
    if (clamp(Math.round(scroll.get()), 0, last) === activeIndex) return;
    glideTo(activeIndex);
  }, [activeIndex, last, scroll, glideTo]);

  // Smooth autonomous timeline gliding when enabled and unobstructed
  useEffect(() => {
    if (!autoPlay || reduce || hovered || focused || !inView || docHidden || count < 2) {
      return;
    }
    const timer = window.setInterval(() => {
      if (draggingRef.current) return;
      const next = getNextTimelineIndex(latest.current.activeIndex, count, 1);
      glideTo(next, 0);
    }, autoPlayIntervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlay, autoPlayIntervalMs, count, docHidden, focused, glideTo, hovered, inView, reduce]);

  const select = useCallback(
    (index: number, focus = false) => {
      const target = clamp(index, 0, latest.current.last);
      const isAlreadyActive = target === latest.current.activeIndex;
      if (isAlreadyActive && !focus) {
        const currentEvent = latest.current.events[target];
        if (currentEvent) onActiveSelect?.(currentEvent.id);
        return;
      }
      glideTo(target);
      if (focus) buttonsRef.current[target]?.focus({ preventScroll: true });
    },
    [glideTo, onActiveSelect],
  );

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
      const next =
        e.key === "ArrowRight"
          ? index + 1
          : e.key === "ArrowLeft"
            ? index - 1
            : e.key === "Home"
              ? 0
              : e.key === "End"
                ? latest.current.last
                : null;
      if (next === null) return;
      e.preventDefault();
      select(next, true);
    },
    [select],
  );

  const drag = useRef({
    id: -1,
    startX: 0,
    startScroll: 0,
    moved: false,
    lastX: 0,
    lastT: 0,
    prevX: 0,
    prevT: 0,
  });

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    stopGlide();
    const now = performance.now();
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startScroll: scroll.get(),
      moved: false,
      lastX: e.clientX,
      lastT: now,
      prevX: e.clientX,
      prevT: now,
    };
    draggingRef.current = true;
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!draggingRef.current || e.pointerId !== d.id) return;
    const dx = e.clientX - d.startX;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      capturePointer(e.currentTarget, e.pointerId);
    }
    const raw = d.startScroll - dx / step;
    scroll.set(
      raw < 0
        ? raw * RUBBER_BAND
        : raw > last
          ? last + (raw - last) * RUBBER_BAND
          : raw,
    );
    d.prevX = d.lastX;
    d.prevT = d.lastT;
    d.lastX = e.clientX;
    d.lastT = performance.now();
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!draggingRef.current || e.pointerId !== d.id) return;
    draggingRef.current = false;
    if (!d.moved) return;
    releasePointer(e.currentTarget, e.pointerId);
    const dt = d.lastT - d.prevT;
    const vpx = dt > 0 ? (d.lastX - d.prevX) / dt : 0;
    settle((-vpx * 1000) / step);
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let settleTimer: number | undefined;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      stopGlide();
      const { step, last } = latest.current;
      scroll.set(clamp(scroll.get() + e.deltaX / step, -0.3, last + 0.3));
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(
        () =>
          glideTo(clamp(Math.round(scroll.get()), 0, latest.current.last), 0),
        140,
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(settleTimer);
    };
  }, [scroll, stopGlide, glideTo]);

  useEffect(() => stopGlide, [stopGlide]);

  const dates = useMemo(() => events.map((e) => toDate(e.date)), [events]);

  const yearMarks = useMemo(() => {
    const marks: { key: string; label: string; position: number }[] = [];
    let previous: number | null = null;
    dates.forEach((date, i) => {
      const year = date.getUTCFullYear();
      if (year === previous) return;
      previous = year;
      marks.push({
        key: String(year),
        label: formatYear(date),
        position: i,
      });
    });
    return marks;
  }, [dates, formatYear]);

  return (
    <section
      ref={stageRef}
      data-testid="education-timeline"
      data-active-id={activeId}
      aria-label={ariaLabel ?? t("label")}
      aria-describedby={hintId}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={cn(
        "[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
        "relative w-full cursor-grab touch-pan-y overscroll-x-contain [clip-path:inset(0)] active:cursor-grabbing",
        TOUCH_GESTURE_CLASS,
        className,
      )}
      style={{ height }}
    >
      <p id={hintId} className="sr-only">
        {t("hint")}
      </p>
      {years
        ? yearMarks.map((mark) => (
            <YearMark
              key={mark.key}
              scroll={scroll}
              position={mark.position}
              step={step}
              label={mark.label}
              fontSize={height * 0.145}
            />
          ))
        : null}
      {cables ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full stroke-foreground/[0.15] [mask-image:linear-gradient(to_bottom,transparent,black_6%,black_94%,transparent)]"
          fill="none"
          strokeWidth={1}
        >
          {events.map((event, i) => (
            <Cables
              key={event.id}
              scroll={scroll}
              index={i}
              geometry={geometry}
              height={height}
            />
          ))}
        </svg>
      ) : null}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 text-[#ff4829]/85"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, transparent, currentColor 8%, currentColor 92%, transparent)",
        }}
      />
      {ruler
        ? events
            .slice(0, -1)
            .map((event, i) => (
              <GapTicks
                key={event.id}
                scroll={scroll}
                index={i}
                geometry={geometry}
                gap={gap}
              />
            ))
        : null}
      <ul className="absolute inset-0">
        {events.map((event, i) => (
          <TimelineCard
            key={event.id}
            scroll={scroll}
            index={i}
            geometry={geometry}
            event={event}
            dateLabel={formatDateLabel(dates[i])}
            active={i === activeIndex}
            onSelect={select}
            onKeyDown={onKeyDown}
            onCardHoverChange={setHovered}
            buttonRef={(node) => {
              buttonsRef.current[i] = node;
            }}
          />
        ))}
      </ul>
    </section>
  );
}

export default Timeline;
