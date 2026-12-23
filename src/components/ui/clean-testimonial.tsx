import {getCommentUi} from '@/src/data/commentUiTranslations';
import ReplyViewport,{MAX_VISIBLE_REPLIES} from "./ReplyViewport";
import {orderPublicReplyTree} from "@/src/utils/commentReplyTree";
import './public-comment-cards.css';
"use client";
import "./moderator-identity.css";

import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { motion, AnimatePresence } from "motion/react";
import {
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreVertical,
  Pin,
  PinOff,
  Reply,
  Trash2,
} from "lucide-react";
import {
  AdminAuthorName,
  AdminAvatar,
  CommentRoleBadge,
} from "@/src/components/ui/AdminIdentityBadge";
import {
  canAutoplayRun,
  computeCommentReadDurationMs,
  computeRemainingMs,
  computeWrappedIndex,
  getVisibleAvatarStripIndices,
  resolveSwipeDirection,
  shouldIgnoreSwipeTarget,
  togglePauseLockState,
} from "@/src/utils/commentCarousel";
import {
  getAuthorInitials,
  getInitialsHueClass,
  type CommentThread,
  type VisitorComment,
} from "@/src/utils/comments";

export interface CleanTestimonialLabels {
  emptyTitle: string;
  emptySubtitle: string;
  justNowLabel: string;
  visitorRoleLabel: string;
  adminRoleLabel: string;
  adminPinnedBadge: string;
  adminMenuLabel: string;
  adminPinAction: string;
  adminUnpinAction: string;
  adminDeleteAction: string;
  noRepliesYetLabel: string;
  replyBtn: string;
  deleteBtn: string;
  deleteConfirmTitle: string;
  deleteConfirmCancel: string;
  deleteConfirmAction: string;
  deletingBtn: string;
  deletedTombstone: string;
  deletedReplyHint: string;
}

export interface CleanTestimonialProps {
  threads: CommentThread[];
  activeId?: string | null;
  onActiveIdChange?: (id: string) => void;
  locale: string;
  labels: CleanTestimonialLabels;
  renderReactions?: (
    item: VisitorComment,
    onPickerOpenChange?: (open: boolean) => void
  ) => React.ReactNode;
  canDeleteComment?: (item: VisitorComment) => boolean;
  isAdminVerified?: boolean;
  pinningId?: string | null;
  onAdminPinToggle?: (item: VisitorComment) => void;
  confirmDeleteId?: string | null;
  deletingId?: string | null;
  onRequestDelete?: (item: VisitorComment) => void;
  onCancelDelete?: () => void;
  onConfirmDelete?: (item: VisitorComment) => void;
  onToggleReply?: (item: VisitorComment) => void;
  pauseAutoAdvance?: boolean;
}

function getInitialReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function AvatarThumb({
  authorName,
  avatarUrl,
  sizeClass,
  textClass,
  broken,
  onBroken,
}: {
  authorName: string;
  avatarUrl: string | null;
  sizeClass: string;
  textClass: string;
  broken: boolean;
  onBroken: () => void;
}) {
  if (avatarUrl && !broken) {
    return (
      <img
        src={avatarUrl}
        alt={authorName}
        referrerPolicy="no-referrer"
        onError={onBroken}
        className={`${sizeClass} rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} inline-flex items-center justify-center rounded-full border font-ea-display font-bold tracking-tight select-none ${textClass} ${getInitialsHueClass(
        authorName
      )}`}
    >
      {getAuthorInitials(authorName)}
    </span>
  );
}

function PublicCommentRoleBadge({item,labels,locale}:{item:VisitorComment;labels:CleanTestimonialLabels;locale:string}) {
  return <CommentRoleBadge {...item} adminLabel={labels.adminRoleLabel} visitorLabel={labels.visitorRoleLabel} moderatorLabel={getCommentUi(locale).t('moderator')}/>;
}

function formatCommentTimestamp(
  iso: string,
  locale: string,
  justNowLabel: string
): string {
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return "";
  const diffSec = Math.round((Date.now() - parsed) / 1000);
  if (diffSec < 60 && diffSec >= -30) {
    return justNowLabel;
  }
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(parsed));
  } catch {
    return new Date(parsed).toLocaleDateString();
  }
}

function formatCleanCommentMessage(raw: string): string {
  const cleaned = raw
    .replace(/[ \t]*\[\[sticker:[^\]]+\]\][ \t]*/gi, " ")
    .replace(/ +(\r?\n)/g, "$1")
    .trim();
  return cleaned || raw.trim();
}

function isTargetInteractiveForSwipe(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const interactiveAncestor = Boolean(
    target.closest(
      'button, a, input, textarea, select, label, [role="button"], [role="dialog"], [role="alertdialog"], [role="toolbar"], [data-no-swipe="true"]'
    )
  );
  return shouldIgnoreSwipeTarget(
    target.tagName,
    target.isContentEditable,
    interactiveAncestor
  );
}

function isTargetEditableForKeys(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toUpperCase();
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function isTargetInteractiveForPause(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      'button, a, input, textarea, select, label, [role="button"], [role="dialog"], [role="alertdialog"], [role="toolbar"], [data-no-swipe="true"]'
    )
  );
}

function isDoubleClickSelectingTextAtPoint(clientX: number, clientY: number): boolean {
  if (typeof window === "undefined" || !window.getSelection) return false;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return false;
  const selectedText = selection.toString().trim();
  if (selectedText.length === 0) return false;

  const range = selection.getRangeAt(0);
  const rects = Array.from(range.getClientRects());
  if (rects.length === 0) return false;

  const marginPx = 8;
  return rects.some(
    (rect) =>
      rect.width > 0 &&
      rect.height > 0 &&
      clientX >= rect.left - marginPx &&
      clientX <= rect.right + marginPx &&
      clientY >= rect.top - marginPx &&
      clientY <= rect.bottom + marginPx
  );
}

export function CleanTestimonial({
  threads,
  activeId,
  onActiveIdChange,
  locale,
  labels,
  renderReactions,
  canDeleteComment,
  isAdminVerified = false,
  pinningId,
  onAdminPinToggle,
  confirmDeleteId,
  deletingId,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onToggleReply,
  pauseAutoAdvance = false,
}: CleanTestimonialProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const slideViewportRef=useRef<HTMLDivElement|null>(null);
  const avatarStripRef=useRef<HTMLDivElement|null>(null);
  const swipeRef = useRef<{
    id: number | null;
    startX: number;
    startY: number;
    ignored: boolean;
  }>({ id: null, startX: 0, startY: 0, ignored: true });

  const [internalIndex, setInternalIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isReactionOpen, setIsReactionOpen] = useState(false);
  const [expandedReplyRoot,setExpandedReplyRoot]=useState<string|null>(null);
  const [showAllReplies,setShowAllReplies]=useState(false);
  const wheelGestureRef=useRef({lastAt:0,sum:0,locked:false});

  const [isTouchActive, setIsTouchActive] = useState(false);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isPauseLocked, setIsPauseLocked] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document === "undefined"
      ? true
      : document.visibilityState === "visible"
  );
  const activeCardKeyRef = useRef<string | null>(null);
  const lastTimerResetRef = useRef<number>(0);
  const remainingMsRef = useRef<number>(0);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    getInitialReducedMotion
  );

  // Respect prefers-reduced-motion by simplifying animations while keeping rotation order & 3s timing
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Track browser tab visibility so autoplay stops when tab is hidden
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (!isAdminVerified && openMenuId !== null) {
      setOpenMenuId(null);
    }
  }, [isAdminVerified, openMenuId]);

  const resolvedIndex = useMemo(() => {
    if (threads.length === 0) return 0;
    if (activeId) {
      const idx = threads.findIndex((t) => t.root.id === activeId);
      if (idx >= 0) return idx;
    }
    return Math.min(internalIndex, threads.length - 1);
  }, [threads, activeId, internalIndex]);

  // Keep the selected avatar in view, without moving the main page vertically.
  useEffect(()=>{
    const strip=avatarStripRef.current;
    if(!strip)return;
    const selected=strip.querySelector<HTMLElement>('button[aria-current="true"]');
    if(!selected)return;
    const left=selected.getBoundingClientRect().left-strip.getBoundingClientRect().left+strip.scrollLeft+(selected.offsetWidth-strip.clientWidth)/2;
    strip.scrollTo({left:Math.max(0,left),behavior:prefersReducedMotion?'auto':'smooth'});
  },[resolvedIndex,threads.length,prefersReducedMotion]);

  // Keep internalIndex aligned when activeId changes externally (e.g., Supabase Realtime inserts)
  useEffect(() => {
    if (threads.length === 0) {
      setInternalIndex(0);
      return;
    }
    if (resolvedIndex !== internalIndex) {
      setInternalIndex(resolvedIndex);
    }
  }, [resolvedIndex, internalIndex, threads.length]);

  const selectIndex = useCallback(
    (nextIdx: number, direction?: 1 | -1, isManual = true) => {
      if (threads.length === 0) return;
      const bounded = ((nextIdx % threads.length) + threads.length) % threads.length;
      if (direction) {
        setSlideDirection(direction);
      } else if (bounded !== resolvedIndex) {
        setSlideDirection(bounded > resolvedIndex ? 1 : -1);
      }
      setInternalIndex(bounded);
      setOpenMenuId(null);
      setIsReactionOpen(false);
      if (isManual) {
        setExpandedReplyRoot(null);
        setShowAllReplies(false);
        setIsPauseLocked(false);
        setIsTouchActive(false);
        setTimerResetKey((prev) => prev + 1);
      }
      onActiveIdChange?.(threads[bounded].root.id);
    },
    [threads, resolvedIndex, onActiveIdChange]
  );

  const navigateStep = useCallback(
    (delta: -1 | 1, isManual = true) => {
      if (threads.length <= 1) return;
      const targetIdx = computeWrappedIndex(resolvedIndex, delta, threads.length);
      selectIndex(targetIdx, delta, isManual);
    },
    [threads.length, resolvedIndex, selectIndex]
  );

  const handleNext = useCallback(() => navigateStep(1, true), [navigateStep]);
  const handlePrev = useCallback(() => navigateStep(-1, true), [navigateStep]);

  const currentThread = threads[resolvedIndex] ?? threads[0];
  const currentRoot = currentThread?.root;
  const currentReplies = currentThread?.replies ?? [];
  const repliesExpanded=Boolean(currentRoot&&expandedReplyRoot===currentRoot.id&&currentReplies.length>0);
  const orderedReplies=currentRoot&&repliesExpanded?orderPublicReplyTree(currentRoot,currentReplies):[];
  const replyLimit=showAllReplies?orderedReplies.length:MAX_VISIBLE_REPLIES;
  const shownReplies=orderedReplies.slice(0,replyLimit);
  const ui=getCommentUi(locale);
  const viewReplyLabel=(n:number)=>ui.count('viewReplies',n);
  const moreReplyLabel=(n:number)=>ui.count('viewMore',n);
  const hideReplyLabel=ui.t('hideReplies');
  useEffect(()=>{setExpandedReplyRoot(null);setShowAllReplies(false);},[currentRoot?.id]);
  useEffect(()=>{
    const viewport=slideViewportRef.current;if(!viewport)return;
    const frame=requestAnimationFrame(()=>{
      if(!repliesExpanded){viewport.scrollTop=0;return;}
      const tray=viewport.querySelector('.ea-public-replies');
      if(tray)viewport.scrollTo({top:Math.max(0,tray.getBoundingClientRect().top-viewport.getBoundingClientRect().top+viewport.scrollTop-6),behavior:prefersReducedMotion?'auto':'smooth'});
    });
    return ()=>cancelAnimationFrame(frame);
  },[repliesExpanded,currentRoot?.id,prefersReducedMotion]);

  const readDurationMs = useMemo(
    () => (currentRoot ? computeCommentReadDurationMs(currentRoot) : 3000),
    [currentRoot]
  );

  const isHoverPaused=false; // A stationary pointer does not interrupt continuous rotation.

  const isAutoplayActive = canAutoplayRun({
    count: threads.length,
    isPageVisible,
    isExternallyPaused: pauseAutoAdvance || repliesExpanded,
    isTouchActive,
    isHoverPaused,
    isPauseLocked,
    isReactionOpen,
    isMenuOpen: openMenuId !== null,
    isConfirmingDelete: Boolean(confirmDeleteId),
  });

  // Keep a single remaining-time-aware timer keyed to the active card & explicit reset counter
  const clearScheduledTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const nextCardKey = currentRoot?.id ?? null;
    const cardChanged = activeCardKeyRef.current !== nextCardKey;
    const manualReset = lastTimerResetRef.current !== timerResetKey;

    if (cardChanged || manualReset) {
      activeCardKeyRef.current = nextCardKey;
      lastTimerResetRef.current = timerResetKey;
      remainingMsRef.current = readDurationMs;
      startedAtRef.current = null;
    }
  }, [currentRoot?.id, readDurationMs, timerResetKey]);

  useEffect(() => {
    clearScheduledTimer();

    if (!currentRoot || threads.length <= 1) {
      startedAtRef.current = null;
      return;
    }

    if (!isAutoplayActive) {
      if (startedAtRef.current !== null) {
        remainingMsRef.current = computeRemainingMs(
          remainingMsRef.current,
          startedAtRef.current,
          Date.now()
        );
        startedAtRef.current = null;
      }
      return;
    }

    const delay =
      remainingMsRef.current > 0 ? Math.max(16, remainingMsRef.current) : readDurationMs;
    remainingMsRef.current = delay;
    startedAtRef.current = Date.now();

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      startedAtRef.current = null;
      remainingMsRef.current = 0;
      navigateStep(1, false);
    }, delay);

    return () => {
      clearScheduledTimer();
      if (startedAtRef.current !== null) {
        remainingMsRef.current = computeRemainingMs(
          remainingMsRef.current,
          startedAtRef.current,
          Date.now()
        );
        startedAtRef.current = null;
      }
    };
  }, [
    isAutoplayActive,
    currentRoot?.id,
    readDurationMs,
    timerResetKey,
    threads.length,
    navigateStep,
    clearScheduledTimer,
  ]);

  // Reset reaction-open hold when active comment changes
  useEffect(() => {
    setIsReactionOpen(false);
  }, [currentRoot?.id]);

  // Toggle shared pause lock (used by both double-click on empty card space and Space key)
  const toggleSharedPauseLock = useCallback(() => {
    if (threads.length <= 1) return;
    const { nextLocked } = togglePauseLockState(
      isPauseLocked,
      isPointerInside
    );
    setIsPauseLocked(nextLocked);
  }, [isPauseLocked, isPointerInside, threads.length]);

  // Track pointer position for manual pause-lock gesture without hover-pausing rotation.
  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    setIsPointerInside(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    setIsPointerInside(false);
  };

  // Double-click empty non-interactive card area toggles pause lock while preserving clicks & text selection
  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (threads.length <= 1) return;
    if (isTargetInteractiveForPause(e.target)) return;
    if (isDoubleClickSelectingTextAtPoint(e.clientX, e.clientY)) return;
    // Clear any accidental caret-snapped selection from empty whitespace double-click
    if (typeof window !== "undefined" && window.getSelection) {
      window.getSelection()?.removeAllRanges();
    }
    toggleSharedPauseLock();
  };

  // Simple one-step touch/pointer swipe handlers (card stays stationary during swipe!)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      setIsTouchActive(true);
    }
    if (threads.length <= 1 || e.pointerType === "mouse") {
      swipeRef.current.ignored = true;
      return;
    }
    swipeRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      ignored: isTargetInteractiveForSwipe(e.target),
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      setIsTouchActive(false);
    }
    const state = swipeRef.current;
    swipeRef.current = { id: null, startX: 0, startY: 0, ignored: true };
    if (state.ignored || state.id !== e.pointerId || threads.length <= 1) return;
    const direction = resolveSwipeDirection({
      dx: e.clientX - state.startX,
      dy: e.clientY - state.startY,
    });
    if (direction !== 0) {
      navigateStep(direction, true);
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      setIsTouchActive(false);
    }
    swipeRef.current = { id: null, startX: 0, startY: 0, ignored: true };
  };

  // A horizontal trackpad gesture advances one main comment; vertical scroll is never intercepted.
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>)=>{
    if(threads.length<=1||isTargetInteractiveForSwipe(e.target))return;
    const dx=e.shiftKey&&Math.abs(e.deltaX)<Math.abs(e.deltaY)?e.deltaY:e.deltaX;
    const dy=e.shiftKey?0:e.deltaY;
    if(Math.abs(dx)<Math.abs(dy)*1.3||Math.abs(dx)<1)return;
    const now=performance.now(),gesture=wheelGestureRef.current;
    if(now-gesture.lastAt>240){gesture.sum=0;gesture.locked=false;}
    gesture.lastAt=now;
    if(gesture.locked)return;
    gesture.sum+=dx*(e.deltaMode===1?16:e.deltaMode===2?Math.max(280,cardRef.current?.clientWidth||280):1);
    if(Math.abs(gesture.sum)>=52){gesture.locked=true;const direction=gesture.sum>0?1:-1;gesture.sum=0;navigateStep(direction,true);}
  };

  // Shortcuts also work from the page when the comment card is visible, without stealing inputs.
  useEffect(()=>{
    const onPageKey=(event:KeyboardEvent)=>{
      if(threads.length<=1||event.repeat||event.defaultPrevented||isTargetEditableForKeys(event.target))return;
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight'&&event.key!=='<'&&event.key!=='>')return;
      const card=cardRef.current;
      if(!card||event.target instanceof Node&&card.contains(event.target))return;
      if(document.activeElement!==document.body&&document.activeElement!==document.documentElement)return;
      const rect=card.getBoundingClientRect();
      if(Math.min(window.innerHeight,rect.bottom)-Math.max(0,rect.top)<100)return;
      event.preventDefault();navigateStep(event.key==='ArrowLeft'||event.key==='<'?-1:1,true);
    };
    window.addEventListener('keydown',onPageKey);return()=>window.removeEventListener('keydown',onPageKey);
  },[threads.length,navigateStep]);

  // Keyboard ArrowLeft / ArrowRight navigation + Space pause-lock toggle
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (threads.length <= 1 || isTargetEditableForKeys(e.target)) return;
    if (e.key === "ArrowLeft" || e.key === "<") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight" || e.key === ">") {
      e.preventDefault();
      handleNext();
    } else if (e.key === " " || e.code === "Space") {
      // Preserve native Space activation on buttons, links, and other interactive controls
      if (isTargetInteractiveForPause(e.target)) return;
      e.preventDefault();
      if (e.repeat) return;
      toggleSharedPauseLock();
    }
  };

  const handleReactionPickerOpenChange = useCallback((open: boolean) => {
    setIsReactionOpen(open);
  }, []);

  if (threads.length === 0 || !currentRoot) {
    return (
      <div
        data-testid="comments-empty-state"
        className="liquid-glass-card comments-liquid-glass-frame w-full rounded-[26px] px-6 py-12 text-center sm:px-10"
      >
        <p className="font-ea-display text-xl font-bold tracking-[-0.02em] text-[var(--text-ink)]">
          {labels.emptyTitle}
        </p>
        <p className="mx-auto mt-2 max-w-md text-[14px] font-light text-[var(--text-muted)]">
          {labels.emptySubtitle}
        </p>
      </div>
    );
  }

  const timestampText = formatCommentTimestamp(
    currentRoot.createdAt,
    locale,
    labels.justNowLabel
  );

  const rootCanDeleteVisitor = canDeleteComment?.(currentRoot) ?? false;
  const rootCanShowDeleteConfirm = rootCanDeleteVisitor || isAdminVerified;
  const rootConfirmingDelete = confirmDeleteId === currentRoot.id;
  const rootDeleting = deletingId === currentRoot.id;
  const rootPinning = pinningId === currentRoot.id;

  const { indices: avatarIndices, overflowCount: avatarOverflow } =
    getVisibleAvatarStripIndices(threads.length, resolvedIndex, 9);

  const rootCardToneClass = "liquid-glass-card ea-public-comments-wrap";

  const slideVariants = {
    enter: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir * 44 },
    center: { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir * -44 },
  };

  return (
    <div
      ref={cardRef}
      tabIndex={threads.length > 1 ? 0 : undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${String(resolvedIndex + 1).padStart(2, "0")} / ${String(threads.length).padStart(2, "0")}`}
      data-testid="clean-testimonial-card"
      data-admin-card={currentRoot.isAdmin ? "true" : "false"}
      data-active-index={resolvedIndex}
      data-active-id={currentRoot.id}
      data-read-duration-ms={readDurationMs}
      data-remaining-ms={remainingMsRef.current}
      data-autoplay-state={isAutoplayActive ? "running" : "paused"}
      data-pause-locked={isPauseLocked ? "true" : "false"}
      data-hover-paused={isHoverPaused ? "true" : "false"}
      data-hover-suppressed="false"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      className={`comments-liquid-glass-frame relative w-full overflow-hidden rounded-[26px] px-4 py-5 outline-none transition-[border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 sm:rounded-[28px] sm:px-5 sm:py-5 ${rootCardToneClass}`}
      style={{ touchAction: "pan-y", overscrollBehaviorX:"contain" }}
    >
      {/* Top Selector Bar: Windowed clickable avatar strip + Pinned pill + 01 / 0N counter + Admin Menu */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-line)]/70 pb-3">
        <div
          ref={avatarStripRef} className="ea-public-avatar-strip flex min-w-0 items-center gap-2"
          data-no-swipe="true"
        >
          {avatarIndices.map((idx, pos) => {
            const thread = threads[idx];
            if (!thread) return null;
            const isSelected = idx === resolvedIndex;
            const authorLabel = thread.root.isDeleted
              ? "?"
              : thread.root.authorName;
            return (
              <button
                key={thread.root.id}
                type="button"
                aria-label={`${authorLabel} (${idx + 1}/${threads.length})`}
                aria-current={isSelected ? "true" : undefined}
                data-avatar-role={thread.root.isDeleted ? "visitor" : thread.root.isAdmin ? "admin" : thread.root.isModerator ? "moderator" : "visitor"}
                onClick={() => selectIndex(idx, undefined, true)}
                className={`relative h-10 w-10 shrink-0 rounded-full p-0.5 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  pos > 0 ? "sm:-ml-1.5" : ""
                } ${
                  isSelected
                    ? "z-10 scale-105 ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]"
                    : "opacity-75 hover:z-10 hover:scale-105 hover:opacity-100"
                }`}
              >
                {thread.root.isAdmin && !thread.root.isDeleted ? (
                  <AdminAvatar sizeClass="h-full w-full" alt={authorLabel} />
                ) : (
                  <div className={"h-full w-full overflow-hidden rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)]"+(thread.root.isModerator&&!thread.root.isDeleted?" ea-moderator-avatar":"")}>
                    <AvatarThumb
                      authorName={authorLabel}
                      avatarUrl={
                        thread.root.isDeleted ? null : thread.root.avatarUrl
                      }
                      sizeClass="h-full w-full"
                      textClass="text-[11px]"
                      broken={Boolean(
                        thread.root.avatarUrl &&
                          brokenUrls[thread.root.avatarUrl]
                      )}
                      onBroken={() => {
                        if (thread.root.avatarUrl) {
                          setBrokenUrls((prev) => ({
                            ...prev,
                            [thread.root.avatarUrl!]: true,
                          }));
                        }
                      }}
                    />
                  </div>
                )}
              </button>
            );
          })}

          {avatarOverflow > 0 && (
            <span
              data-testid="avatar-strip-overflow"
              className="font-ea-mono ml-1.5 inline-flex h-7 items-center rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)]/80 px-2 text-[10.5px] font-semibold text-[var(--text-muted)] tabular-nums"
            >
              +{avatarOverflow}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {currentRoot.isPinned && !currentRoot.isDeleted && (
            <span
              data-testid="comment-pinned-badge"
              className="font-ea-mono inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/45 bg-[#ff4829]/10 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#c93318] uppercase dark:border-[#fbbf24]/40 dark:bg-[#ff5c3d]/15 dark:text-[#ffd27d]"
            >
              <Pin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{labels.adminPinnedBadge}</span>
            </span>
          )}

          <div className="ea-carousel-navigation" data-no-swipe="true">
            {threads.length>1&&<button type="button" className="ea-carousel-nav" data-testid="comment-prev-button" onClick={handlePrev} aria-label={ui.t('previous')} title={ui.t('previous')+' (←)'}><ChevronLeft size={17} aria-hidden="true"/></button>}
          <div
            data-testid="testimonial-counter"
            className="liquid-glass-well font-ea-mono inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[11.5px] tracking-[0.12em] whitespace-nowrap text-[var(--text-muted)] tabular-nums"
          >
            <span className="font-bold text-[var(--text-ink)]">
              {String(resolvedIndex + 1).padStart(2, "0")}
            </span>
            <span className="mx-1 text-[var(--text-muted)]/55">/</span>
            <span>{String(threads.length).padStart(2, "0")}</span>
          </div>
            {threads.length>1&&<button type="button" className="ea-carousel-nav" data-testid="comment-next-button" onClick={handleNext} aria-label={ui.t('next')} title={ui.t('next')+' (→)'}><ChevronRight size={17} aria-hidden="true"/></button>}
          </div>

          {isAdminVerified && !currentRoot.isDeleted && (
            <PopoverPrimitive.Root
              open={openMenuId === currentRoot.id}
              onOpenChange={(open) =>
                setOpenMenuId(open ? currentRoot.id : null)
              }
            >
              <PopoverPrimitive.Trigger asChild>
                <button
                  type="button"
                  data-testid={`admin-menu-trigger-${currentRoot.id}`}
                  aria-label={labels.adminMenuLabel}
                  aria-expanded={openMenuId === currentRoot.id}
                  className="liquid-glass-pill-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <MoreVertical className="h-4 w-4" aria-hidden="true" />
                </button>
              </PopoverPrimitive.Trigger>
              <PopoverPrimitive.Portal>
                <PopoverPrimitive.Content
                  side="bottom"
                  align="end"
                  sideOffset={6}
                  collisionPadding={{ top: 96, bottom: 16, left: 12, right: 12 }}
                  className="z-[90] w-44 rounded-[16px] border border-[var(--border-line)] bg-[var(--bg-elevated)]/95 p-1.5 text-[var(--text-ink)] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.34)] backdrop-blur-md"
                >
                  <button
                    type="button"
                    data-testid={`admin-pin-action-${currentRoot.id}`}
                    disabled={rootPinning}
                    onClick={() => {
                      setOpenMenuId(null);
                      onAdminPinToggle?.(currentRoot);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-60"
                  >
                    {rootPinning ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" aria-hidden="true" />
                    ) : currentRoot.isPinned ? (
                      <PinOff className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <Pin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    )}
                    <span>
                      {currentRoot.isPinned
                        ? labels.adminUnpinAction
                        : labels.adminPinAction}
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid={`admin-delete-action-${currentRoot.id}`}
                    onClick={() => {
                      setOpenMenuId(null);
                      onRequestDelete?.(currentRoot);
                    }}
                    className="mt-0.5 flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--rx-active-ink,var(--accent))] transition-colors hover:bg-[var(--accent-soft)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{labels.adminDeleteAction}</span>
                  </button>
                </PopoverPrimitive.Content>
              </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>
          )}
        </div>
      </div>

      {/* Animated Slide Body (strictly transform + opacity, zero blur animation, stable min-height) */}
      <div ref={slideViewportRef} className="ea-public-slide-viewport min-w-0" tabIndex={0}>
        <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
          <motion.div
            key={currentRoot.id}
            custom={slideDirection}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              prefersReducedMotion
                ? { duration: 0.12 }
                : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
            }
            className="min-w-0 will-change-transform"
          >
            <article id={`public-comment-${currentRoot.id}`} data-public-comment-id={currentRoot.id} tabIndex={-1} className="ea-public-comment-card" data-comment-role={currentRoot.isDeleted?"visitor":currentRoot.isAdmin?"admin":currentRoot.isModerator?"moderator":"visitor"}>
              <div className="ea-public-identity flex min-w-0 items-center gap-3">
                {currentRoot.isAdmin && !currentRoot.isDeleted ? (
                  <AdminAvatar
                    sizeClass="h-10 w-10"
                    alt={currentRoot.authorName}
                  />
                ) : (
                  <div className={"h-10 w-10 shrink-0 rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] p-0.5"+(currentRoot.isModerator&&!currentRoot.isDeleted?" ea-moderator-avatar":"")}>
                    <div className="h-full w-full overflow-hidden rounded-full">
                      <AvatarThumb
                        authorName={
                          currentRoot.isDeleted ? "?" : currentRoot.authorName
                        }
                        avatarUrl={
                          currentRoot.isDeleted ? null : currentRoot.avatarUrl
                        }
                        sizeClass="h-full w-full"
                        textClass="text-[13px]"
                        broken={Boolean(
                          currentRoot.avatarUrl &&
                            brokenUrls[currentRoot.avatarUrl]
                        )}
                        onBroken={() => {
                          if (currentRoot.avatarUrl) {
                            setBrokenUrls((prev) => ({
                              ...prev,
                              [currentRoot.avatarUrl!]: true,
                            }));
                          }
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="min-w-0">
                  <div
                    data-testid="active-comment-author"
                    className="flex min-w-0 items-center gap-1.5 text-[15px] font-bold tracking-[-0.01em] text-[var(--text-ink)]"
                  >
                    {currentRoot.isDeleted ? (
                      <span className="font-ea-mono text-[13px] font-normal italic text-[var(--text-muted)]">
                        {labels.deletedTombstone}
                      </span>
                    ) : currentRoot.isAdmin ? (
                      <><AdminAuthorName name={currentRoot.authorName} className="min-w-0 truncate text-[15.5px]"/><span role="img" title={labels.adminRoleLabel} aria-label={ui.t('verifiedAdmin')} data-testid="public-admin-verified-badge" style={{display:'inline-flex',flexShrink:0,verticalAlign:'middle'}}><BadgeCheck size={15} fill="#168af4" stroke="#fff" strokeWidth={2} aria-hidden="true"/></span></>
                    ) : (
                      <><span className={"min-w-0 truncate"+(currentRoot.isModerator?" ea-moderator-name":"")}>{currentRoot.authorName}</span>{currentRoot.isModerator&&<span role="img" aria-label={ui.t('verifiedModerator')} title={ui.t('verifiedModerator')} style={{display:'inline-flex',flexShrink:0}}><BadgeCheck size={15} fill="#dc2626" stroke="#fff" strokeWidth={2} aria-hidden="true"/></span>}</>
                    )}
                  </div>

    


              {!currentRoot.isDeleted && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <PublicCommentRoleBadge item={currentRoot} labels={labels} locale={locale}/>

                      {timestampText && (
                        <time
                          dateTime={currentRoot.createdAt}
                          className="font-ea-mono text-[10.5px] tracking-[0.06em] text-[var(--text-muted)] uppercase"
                        >
                          {timestampText}
                        </time>
                      )}
                    </div>
                  )}
                </div>
              </div>

            {/* Main Comment Text */}
            <div className="ea-public-body">
              <blockquote
                data-testid="active-comment-message"
                className={`font-ea-sans min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] tracking-[-0.012em] ${
                  currentRoot.isDeleted
                    ? "text-[var(--text-muted)]"
                    : "font-normal text-[var(--text-ink)]"
                }`}
              >
                {currentRoot.isDeleted ? (
                  <span
                    data-testid="deleted-root-tombstone"
                    className="font-ea-mono text-[13.5px] italic text-[var(--text-muted)]"
                  >
                    {labels.deletedTombstone} ·{" "}
                    <span className="not-italic text-[12px] opacity-80">
                      {labels.deletedReplyHint}
                    </span>
                  </span>
                ) : (
                  formatCleanCommentMessage(currentRoot.message)
                )}
              </blockquote>
            </div>


              {!currentRoot.isDeleted && (
                <div
                  className="ea-public-actions flex flex-wrap items-center gap-2"
                  data-no-swipe="true"
                >
                  <div className="min-w-0">
                    {renderReactions?.(
                      currentRoot,
                      handleReactionPickerOpenChange
                    )}
                  </div>

                  <button
                    type="button"
                    data-testid={`comment-reply-btn-${currentRoot.id}`}
                    onClick={() => onToggleReply?.(currentRoot)}
                    className="ea-public-reply-icon" aria-label={labels.replyBtn} title={labels.replyBtn}
                  >
                    <Reply
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                      <span>{labels.replyBtn}</span>
                    </button>

                  {!isAdminVerified &&
                    rootCanDeleteVisitor &&
                    !rootConfirmingDelete && (
                      <button
                        type="button"
                        data-testid={`comment-delete-btn-${currentRoot.id}`}
                        onClick={() => onRequestDelete?.(currentRoot)}
                        className="font-ea-mono inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3.5 text-[11px] font-semibold tracking-[0.04em] text-[var(--rx-active-ink,var(--accent))] uppercase transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:min-h-[36px] sm:px-3"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{labels.deleteBtn}</span>
                      </button>
                    )}
                </div>
              )}
            {/* Inline Delete Confirmation Bar for Root Comment */}
            {rootCanShowDeleteConfirm && rootConfirmingDelete && (
              <div
                role="alertdialog"
                aria-label={labels.deleteConfirmTitle}
                data-testid={`comment-delete-confirm-${currentRoot.id}`}
                data-no-swipe="true"
                className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-4 py-3"
              >
                <span className="text-[13px] font-semibold text-[var(--text-ink)]">
                  {labels.deleteConfirmTitle}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid={`comment-delete-cancel-${currentRoot.id}`}
                    disabled={rootDeleting}
                    onClick={() => onCancelDelete?.()}
                    className="min-h-[36px] rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[12px] font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-page)]"
                  >
                    {labels.deleteConfirmCancel}
                  </button>
                  <button
                    type="button"
                    data-testid={`comment-delete-confirm-btn-${currentRoot.id}`}
                    disabled={rootDeleting}
                    onClick={() => onConfirmDelete?.(currentRoot)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    {rootDeleting && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {rootDeleting
                        ? labels.deletingBtn
                        : labels.deleteConfirmAction}
                    </span>
                  </button>
                </div>
              </div>
            )}

            </article>

            {/* Replies Tray */}
            <div className="ea-public-replies mt-3">
              {currentReplies.length>0&&!repliesExpanded&&(
                <button type="button" className="ea-replies-toggle" data-testid="view-replies-button" aria-expanded={false} data-no-swipe="true" onClick={()=>{setShowAllReplies(false);setExpandedReplyRoot(currentRoot.id);}}>
                  <span className="ea-replies-dash" aria-hidden="true"/>{viewReplyLabel(currentReplies.length)}<ChevronDown size={15} aria-hidden="true"/>
                </button>
              )}
              {repliesExpanded && (
                <>
                <ReplyViewport count={shownReplies.length} assistLabel={labels.replyBtn} paused={pauseAutoAdvance||isReactionOpen||openMenuId!==null||Boolean(confirmDeleteId)||isPauseLocked||prefersReducedMotion||!isPageVisible} onCycleComplete={()=>{}}>
                <div
                  data-testid={`comment-replies-group-${currentRoot.id}`}
                  className="space-y-3"
                >
                  {shownReplies.map(({reply,depth,targetId}) => {
                    const replyTimestamp = formatCommentTimestamp(
                      reply.createdAt,
                      locale,
                      labels.justNowLabel
                    );
                    const replyCanDeleteVisitor =
                      canDeleteComment?.(reply) ?? false;
                    const replyCanShowDeleteConfirm =
                      replyCanDeleteVisitor || isAdminVerified;
                    const replyConfirming = confirmDeleteId === reply.id;
                    const replyDeleting = deletingId === reply.id;

                    return (
                      <article
                        key={reply.id}
                        id={`public-comment-${reply.id}`}
                        data-public-comment-id={reply.id}
                        tabIndex={-1}
                        data-testid={`comment-reply-${reply.id}`}
                        data-admin-reply={reply.isAdmin ? "true" : "false"}
                        data-reply-depth={depth}
                        data-reply-direct={targetId===currentRoot.id?"true":"false"}
                        style={{"--reply-depth":Math.min(depth,3),"--reply-chars":Math.min(76,Math.max(1,...reply.message.split(/\r?\n/).map(line=>Array.from(line.trim()).length)))} as React.CSSProperties}
                        className="ea-public-comment-card" data-comment-role={reply.isDeleted?"visitor":reply.isAdmin?"admin":reply.isModerator?"moderator":"visitor"}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="ea-public-identity flex min-w-0 items-center gap-3">
                            {reply.isAdmin ? (
                              <AdminAvatar
                                sizeClass="h-10 w-10"
                                alt={reply.authorName}
                              />
                            ) : (
                              <div className={"h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border-line)]"+(reply.isModerator&&!reply.isDeleted?" ea-moderator-avatar":"")}>
                                <AvatarThumb
                                  authorName={reply.authorName}
                                  avatarUrl={reply.avatarUrl}
                                  sizeClass="h-full w-full"
                                  textClass="text-[11px]"
                                  broken={Boolean(
                                    reply.avatarUrl &&
                                      brokenUrls[reply.avatarUrl]
                                  )}
                                  onBroken={() => {
                                    if (reply.avatarUrl) {
                                      setBrokenUrls((prev) => ({
                                        ...prev,
                                        [reply.avatarUrl!]: true,
                                      }));
                                    }
                                  }}
                                />
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                {reply.isAdmin ? (
                                  <span className="inline-flex min-w-0 items-center gap-1"><AdminAuthorName name={reply.authorName} className="min-w-0 truncate text-[15px]"/><span role="img" title={labels.adminRoleLabel} aria-label={ui.t('verifiedAdmin')} data-testid="public-admin-verified-badge" style={{display:'inline-flex',flexShrink:0}}><BadgeCheck size={15} fill="#168af4" stroke="#fff" strokeWidth={2} aria-hidden="true"/></span></span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 truncate text-[15px] font-bold text-[var(--text-ink)]">
                                    <span className={reply.isModerator?"ea-moderator-name":undefined}>{reply.authorName}</span>{reply.isModerator&&<span role="img" title={ui.t('verifiedModerator')} aria-label={ui.t('verifiedModerator')}><BadgeCheck size={15} fill="#dc2626" stroke="#fff" strokeWidth={2} aria-hidden="true"/></span>}
                                  </span>
                                )}

                                {reply.replyToAuthor && (targetId ? (
                                  <a
                                    className="ea-reply-mention"
                                    href={`#public-comment-${targetId}`}
                                    onClick={(event)=>{
                                      event.preventDefault();
                                      const target=Array.from(cardRef.current?.querySelectorAll<HTMLElement>('[data-public-comment-id]')??[]).find(item=>item.dataset.publicCommentId===targetId);
                                      if(!target)return;
                                      setTimerResetKey(k=>k+1);
                                      target.focus({preventScroll:true});
                                      target.scrollIntoView({behavior:prefersReducedMotion?'auto':'smooth',block:targetId===currentRoot.id?'start':'nearest'});
                                    }}
                                  >@{reply.replyToAuthor}</a>
                                ) : (
                                  <span className="ea-reply-mention-unlinked">@{reply.replyToAuthor}</span>
                                ))}
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                                <PublicCommentRoleBadge item={reply} labels={labels} locale={locale}/>

                                {replyTimestamp && (
                                  <time
                                    dateTime={reply.createdAt}
                                    className="font-ea-mono text-[10.5px] tracking-[0.06em] text-[var(--text-muted)] uppercase"
                                  >
                                    {replyTimestamp}
                                  </time>
                                )}
                              </div>
                            </div>
                          </div>

                          {isAdminVerified && (
                            <PopoverPrimitive.Root
                              open={openMenuId === reply.id}
                              onOpenChange={(open) =>
                                setOpenMenuId(open ? reply.id : null)
                              }
                            >
                              <PopoverPrimitive.Trigger asChild>
                                <button
                                  type="button"
                                  data-testid={`admin-menu-trigger-${reply.id}`}
                                  aria-label={labels.adminMenuLabel}
                                  aria-expanded={openMenuId === reply.id}
                                  className="liquid-glass-pill-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                                >
                                  <MoreVertical
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                </button>
                              </PopoverPrimitive.Trigger>
                              <PopoverPrimitive.Portal>
                                <PopoverPrimitive.Content
                                  side="bottom"
                                  align="end"
                                  sideOffset={6}
                                  collisionPadding={{
                                    top: 96,
                                    bottom: 16,
                                    left: 12,
                                    right: 12,
                                  }}
                                  className="z-[90] w-40 rounded-[14px] border border-[var(--border-line)] bg-[var(--bg-elevated)]/95 p-1.5 text-[var(--text-ink)] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.34)] backdrop-blur-md"
                                >
                                  <button
                                    type="button"
                                    data-testid={`admin-delete-action-${reply.id}`}
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      onRequestDelete?.(reply);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--rx-active-ink,var(--accent))] transition-colors hover:bg-[var(--accent-soft)]"
                                  >
                                    <Trash2
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>{labels.adminDeleteAction}</span>
                                  </button>
                                </PopoverPrimitive.Content>
                              </PopoverPrimitive.Portal>
                            </PopoverPrimitive.Root>
                          )}
                        </div>

                        <div className="ea-public-body min-w-0 text-[var(--text-ink)] whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                          {formatCleanCommentMessage(reply.message)}
                        </div>

                        <div
                          className="ea-public-actions flex flex-wrap items-center justify-between gap-2"
                          data-no-swipe="true"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            {renderReactions?.(
                              reply,
                              handleReactionPickerOpenChange
                            )}

                            <button
                              type="button"
                              data-testid={`comment-reply-btn-${reply.id}`}
                              onClick={() => onToggleReply?.(reply)}
                              className="ea-public-reply-icon" aria-label={labels.replyBtn} title={labels.replyBtn}
                            >
                              <Reply
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                      <span>{labels.replyBtn}</span>
                    </button>
                          </div>

                          {!isAdminVerified &&
                            replyCanDeleteVisitor &&
                            !replyConfirming && (
                              <button
                                type="button"
                                data-testid={`comment-delete-btn-${reply.id}`}
                                onClick={() => onRequestDelete?.(reply)}
                                className="font-ea-mono inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 text-[10.5px] font-semibold tracking-[0.04em] text-[var(--rx-active-ink,var(--accent))] uppercase transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:min-h-[30px] sm:px-2.5"
                              >
                                <Trash2
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                <span>{labels.deleteBtn}</span>
                              </button>
                            )}
                        </div>

                        {replyCanShowDeleteConfirm && replyConfirming && (
                          <div
                            role="alertdialog"
                            aria-label={labels.deleteConfirmTitle}
                            data-testid={`comment-delete-confirm-${reply.id}`}
                            data-no-swipe="true"
                            className="mt-2.5 ml-0 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-3 py-2.5 sm:ml-[42px]"
                          >
                            <span className="text-[12px] font-semibold text-[var(--text-ink)]">
                              {labels.deleteConfirmTitle}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid={`comment-delete-cancel-${reply.id}`}
                                disabled={replyDeleting}
                                onClick={() => onCancelDelete?.()}
                                className="min-h-[32px] rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[11px] font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-page)]"
                              >
                                {labels.deleteConfirmCancel}
                              </button>
                              <button
                                type="button"
                                data-testid={`comment-delete-confirm-btn-${reply.id}`}
                                disabled={replyDeleting}
                                onClick={() => onConfirmDelete?.(reply)}
                                className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[var(--accent)] px-3 text-[11px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                              >
                                {replyDeleting && (
                                  <Loader2
                                    className="h-3 w-3 animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>
                                  {replyDeleting
                                    ? labels.deletingBtn
                                    : labels.deleteConfirmAction}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
                </ReplyViewport>
                <div className="ea-replies-controls" data-no-swipe="true">
                  {replyLimit<orderedReplies.length&&<button type="button" className="ea-replies-toggle" data-testid="view-more-replies-button" onClick={()=>{setShowAllReplies(true);}}><span className="ea-replies-dash" aria-hidden="true"/>{moreReplyLabel(orderedReplies.length-replyLimit)}<ChevronDown size={15} aria-hidden="true"/></button>}
                  <button type="button" className="ea-replies-toggle" data-testid="hide-replies-button" aria-expanded={true} onClick={()=>{setExpandedReplyRoot(null);setShowAllReplies(false);setTimerResetKey(k=>k+1);}}><span className="ea-replies-dash" aria-hidden="true"/>{hideReplyLabel}<ChevronUp size={15} aria-hidden="true"/></button>
                </div>
                </>
              )}

            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default CleanTestimonial;
