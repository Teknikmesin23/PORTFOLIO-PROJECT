"use client";

import React, { useState, useCallback, useEffect } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  Loader2,
  MessageCircle,
  MoreVertical,
  Pin,
  PinOff,
  Reply,
  Trash2,
} from "lucide-react";
import {
  AdminAuthorName,
  AdminAvatar,
  AdminRoleBadge,
} from "@/src/components/ui/AdminIdentityBadge";
import {
  getAuthorInitials,
  getInitialsHueClass,
  type CommentThread,
  type VisitorComment,
} from "@/src/utils/comments";

export interface CleanTestimonialLabels {
  clickHint: string;
  previousLabel: string;
  nextLabel: string;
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
  renderReactions?: (item: VisitorComment) => React.ReactNode;
  canDeleteComment?: (item: VisitorComment) => boolean;
  isAdminVerified?: boolean;
  pinningId?: string | null;
  onAdminPinToggle?: (item: VisitorComment) => void;
  confirmDeleteId?: string | null;
  deletingId?: string | null;
  onRequestDelete?: (item: VisitorComment) => void;
  onCancelDelete?: () => void;
  onConfirmDelete?: (item: VisitorComment) => void;
  replyTargetParentId?: string | null;
  onToggleReply?: (item: VisitorComment) => void;
  renderReplyComposer?: (target: VisitorComment) => React.ReactNode;
  autoAdvanceMs?: number;
  pauseAutoAdvance?: boolean;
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
        className={`${sizeClass} rounded-full object-cover transition-all duration-300`}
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

function VisitorRoleChip({
  label,
  compact = false,
}: {
  label: string;
  compact?: boolean;
}) {
  return (
    <span
      data-testid="visitor-role-badge"
      className={`font-ea-mono inline-flex shrink-0 items-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)]/80 font-semibold tracking-[0.08em] text-[var(--text-muted)] uppercase ${
        compact ? "px-2 py-0.5 text-[9.5px]" : "px-2.5 py-0.5 text-[10px]"
      }`}
    >
      {label}
    </span>
  );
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
  replyTargetParentId,
  onToggleReply,
  renderReplyComposer,
  autoAdvanceMs = 7500,
  pauseAutoAdvance = false,
}: CleanTestimonialProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isFocusInside, setIsFocusInside] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isAdminVerified && openMenuId !== null) {
      setOpenMenuId(null);
    }
  }, [isAdminVerified, openMenuId]);

  const resolvedIndex = React.useMemo(() => {
    if (threads.length === 0) return 0;
    if (activeId) {
      const idx = threads.findIndex((t) => t.root.id === activeId);
      if (idx >= 0) return idx;
    }
    return Math.min(internalIndex, threads.length - 1);
  }, [threads, activeId, internalIndex]);

  const selectIndex = useCallback(
    (nextIdx: number) => {
      if (threads.length === 0) return;
      const bounded = ((nextIdx % threads.length) + threads.length) % threads.length;
      setInternalIndex(bounded);
      setOpenMenuId(null);
      onActiveIdChange?.(threads[bounded].root.id);
    },
    [threads, onActiveIdChange]
  );

  const handleNext = useCallback(() => {
    if (threads.length <= 1) return;
    selectIndex(resolvedIndex + 1);
  }, [threads.length, resolvedIndex, selectIndex]);

  const handlePrev = useCallback(() => {
    if (threads.length <= 1) return;
    selectIndex(resolvedIndex - 1);
  }, [threads.length, resolvedIndex, selectIndex]);

  const shouldPauseAutoAdvance =
    threads.length <= 1 ||
    pauseAutoAdvance ||
    isPointerInside ||
    isFocusInside ||
    openMenuId !== null ||
    Boolean(confirmDeleteId) ||
    Boolean(replyTargetParentId) ||
    prefersReducedMotion ||
    autoAdvanceMs <= 0;

  useEffect(() => {
    if (shouldPauseAutoAdvance) return;
    const timer = window.setInterval(() => {
      selectIndex(resolvedIndex + 1);
    }, autoAdvanceMs);
    return () => window.clearInterval(timer);
  }, [shouldPauseAutoAdvance, autoAdvanceMs, selectIndex, resolvedIndex]);

  if (threads.length === 0) {
    return (
      <div
        data-testid="comments-empty-state"
        className="w-full rounded-[18px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/75 px-6 py-12 text-center sm:px-10"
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

  const currentThread = threads[resolvedIndex] ?? threads[0];
  const currentRoot = currentThread.root;
  const currentReplies = currentThread.replies;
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

  const activeReplyTargetComment: VisitorComment | null =
    replyTargetParentId === currentRoot.id
      ? currentRoot
      : currentReplies.find((r) => r.id === replyTargetParentId) ?? null;

  const avatarStripThreads = threads.slice(0, 7);

  const rootCardToneClass = currentRoot.isAdmin
    ? "border-[#f59e0b]/45 bg-gradient-to-br from-[#ff4829]/[0.05] via-[var(--bg-surface)] to-[#f59e0b]/[0.055] shadow-[0_20px_50px_-24px_rgba(255,72,41,0.28)] dark:border-[#fbbf24]/35 dark:from-[#ff5c3d]/[0.09] dark:via-[var(--bg-surface)] dark:to-[#fbbf24]/[0.05]"
    : "border-[var(--border-line)] bg-[var(--bg-surface)] shadow-[0_18px_42px_-24px_rgba(0,0,0,0.2)]";

  return (
    <div
      data-testid="clean-testimonial-card"
      data-admin-card={currentRoot.isAdmin ? "true" : "false"}
      onMouseEnter={() => setIsPointerInside(true)}
      onMouseLeave={() => setIsPointerInside(false)}
      onFocusCapture={() => setIsFocusInside(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusInside(false);
        }
      }}
      className={`relative w-full rounded-[20px] border px-5 py-6 transition-colors duration-300 sm:px-9 sm:py-8 ${rootCardToneClass}`}
    >
      {/* Top Selector Bar: Clickable stacked avatars + Pinned pill + 01 / 0N counter + Admin Menu */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-0">
          {avatarStripThreads.map((thread, idx) => {
            const isSelected = idx === resolvedIndex;
            const authorLabel = thread.root.isDeleted
              ? "?"
              : thread.root.authorName;
            return (
              <button
                key={thread.root.id}
                type="button"
                aria-label={`${authorLabel} (${idx + 1}/${threads.length})`}
                onClick={() => selectIndex(idx)}
                className={`relative h-10 w-10 rounded-full p-0.5 transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                  idx > 0 ? "sm:-ml-1.5" : ""
                } ${
                  isSelected
                    ? "z-10 scale-105 ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg-surface)]"
                    : "opacity-75 hover:z-10 hover:scale-105 hover:opacity-100"
                }`}
              >
                {thread.root.isAdmin && !thread.root.isDeleted ? (
                  <AdminAvatar sizeClass="h-full w-full" alt={authorLabel} />
                ) : (
                  <div className="h-full w-full overflow-hidden rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)]">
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
        </div>

        <div className="flex items-center gap-2.5">
          {currentRoot.isPinned && !currentRoot.isDeleted && (
            <span
              data-testid="comment-pinned-badge"
              className="font-ea-mono inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/45 bg-[#ff4829]/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#c93318] uppercase dark:border-[#fbbf24]/40 dark:bg-[#ff5c3d]/15 dark:text-[#ffd27d]"
            >
              <Pin className="h-3 w-3" aria-hidden="true" />
              <span>{labels.adminPinnedBadge}</span>
            </span>
          )}

          <div
            data-testid="testimonial-counter"
            className="font-ea-mono shrink-0 text-[12px] tracking-[0.14em] text-[var(--text-muted)] tabular-nums"
          >
            <span className="font-bold text-[var(--text-ink)]">
              {String(resolvedIndex + 1).padStart(2, "0")}
            </span>
            <span className="mx-1.5 text-[var(--text-muted)]/55">/</span>
            <span>{String(threads.length).padStart(2, "0")}</span>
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)]/80 text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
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
                  className="z-[90] w-44 rounded-[14px] border border-[var(--border-line)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-ink)] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.34)] backdrop-blur-xl"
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

      {/* Main Editorial Quote */}
      <div className="min-h-[64px]">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={currentRoot.id}
            data-testid="active-comment-message"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
            transition={{ duration: 0.22 }}
            className={`font-ea-sans whitespace-pre-wrap break-words tracking-[-0.01em] ${
              currentRoot.isDeleted
                ? "text-[14.5px] leading-[1.6] text-[var(--text-muted)]"
                : "text-[19px] leading-[1.52] font-light text-[var(--text-ink)] sm:text-[23px]"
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
          </motion.blockquote>
        </AnimatePresence>
      </div>

      {/* Author Signature + Vertical Accent + Separated Role/Time + Reactions + Reply + Visitor 30s Delete */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          {currentRoot.isAdmin && !currentRoot.isDeleted ? (
            <AdminAvatar
              sizeClass="h-11 w-11 sm:h-12 sm:w-12"
              alt={currentRoot.authorName}
            />
          ) : (
            <div className="h-11 w-11 shrink-0 rounded-full border border-[var(--accent)]/40 bg-[var(--bg-surface)] p-0.5 sm:h-12 sm:w-12">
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
                    currentRoot.avatarUrl && brokenUrls[currentRoot.avatarUrl]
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

          <span
            aria-hidden="true"
            className={`h-8 w-[2px] shrink-0 ${
              currentRoot.isAdmin && !currentRoot.isDeleted
                ? "bg-gradient-to-b from-[#ff4829] to-[#f59e0b]"
                : "bg-[var(--accent)]/80"
            }`}
          />

          <div className="min-w-0">
            <div
              data-testid="active-comment-author"
              className="truncate text-[15px] font-bold tracking-[-0.01em] text-[var(--text-ink)]"
            >
              {currentRoot.isDeleted ? (
                <span className="font-ea-mono text-[13px] font-normal italic text-[var(--text-muted)]">
                  {labels.deletedTombstone}
                </span>
              ) : currentRoot.isAdmin ? (
                <AdminAuthorName
                  name={currentRoot.authorName}
                  className="text-[15.5px]"
                />
              ) : (
                currentRoot.authorName
              )}
            </div>

            {!currentRoot.isDeleted && (
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                {currentRoot.isAdmin ? (
                  <AdminRoleBadge label={labels.adminRoleLabel} compact />
                ) : (
                  <VisitorRoleChip label={labels.visitorRoleLabel} compact />
                )}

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

        {!currentRoot.isDeleted && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-0">{renderReactions?.(currentRoot)}</div>

            <button
              type="button"
              data-testid={`comment-reply-btn-${currentRoot.id}`}
              onClick={() => onToggleReply?.(currentRoot)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 text-[12px] font-medium text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Reply className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{labels.replyBtn}</span>
            </button>

            {!isAdminVerified && rootCanDeleteVisitor && !rootConfirmingDelete && (
              <button
                type="button"
                data-testid={`comment-delete-btn-${currentRoot.id}`}
                onClick={() => onRequestDelete?.(currentRoot)}
                className="font-ea-mono inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 text-[11px] font-semibold tracking-[0.04em] text-[var(--rx-active-ink,var(--accent))] uppercase transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{labels.deleteBtn}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Inline Delete Confirmation Bar for Root Comment */}
      {rootCanShowDeleteConfirm && rootConfirmingDelete && (
        <div
          role="alertdialog"
          aria-label={labels.deleteConfirmTitle}
          data-testid={`comment-delete-confirm-${currentRoot.id}`}
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-4 py-2.5"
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
              className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1 text-[11.5px] font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-page)]"
            >
              {labels.deleteConfirmCancel}
            </button>
            <button
              type="button"
              data-testid={`comment-delete-confirm-btn-${currentRoot.id}`}
              disabled={rootDeleting}
              onClick={() => onConfirmDelete?.(currentRoot)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {rootDeleting && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              <span>
                {rootDeleting ? labels.deletingBtn : labels.deleteConfirmAction}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Full-Width Terracotta Accent Divider Line */}
      <div
        className="mt-7 h-px w-full bg-[var(--accent)]/85"
        aria-hidden="true"
      />

      {/* Replies Tray inside the same card */}
      <div className="mt-5">
        {currentReplies.length === 0 && !activeReplyTargetComment ? (
          <div
            data-testid="no-replies-placeholder"
            className="flex items-center gap-2.5 py-1 text-[12.5px] text-[var(--text-muted)]"
          >
            <MessageCircle
              className="h-4 w-4 shrink-0 text-[var(--accent)]/75"
              aria-hidden="true"
            />
            <span className="font-ea-mono tracking-[0.01em]">
              {labels.noRepliesYetLabel}
            </span>
          </div>
        ) : null}

        {currentReplies.length > 0 && (
          <div
            data-testid={`comment-replies-group-${currentRoot.id}`}
            className="space-y-3"
          >
            {currentReplies.map((reply) => {
              const replyTimestamp = formatCommentTimestamp(
                reply.createdAt,
                locale,
                labels.justNowLabel
              );
              const replyCanDeleteVisitor = canDeleteComment?.(reply) ?? false;
              const replyCanShowDeleteConfirm =
                replyCanDeleteVisitor || isAdminVerified;
              const replyConfirming = confirmDeleteId === reply.id;
              const replyDeleting = deletingId === reply.id;

              return (
                <article
                  key={reply.id}
                  data-testid={`comment-reply-${reply.id}`}
                  data-admin-reply={reply.isAdmin ? "true" : "false"}
                  className={`rounded-[14px] border px-4 py-3.5 transition-colors ${
                    reply.isAdmin
                      ? "border-[#f59e0b]/45 bg-gradient-to-r from-[#ff4829]/[0.055] via-[var(--bg-page)]/80 to-[#f59e0b]/[0.05] dark:border-[#fbbf24]/35 dark:from-[#ff5c3d]/[0.10] dark:to-[#fbbf24]/[0.05]"
                      : "border-[var(--border-line)] bg-[var(--bg-page)]/55"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {reply.isAdmin ? (
                        <AdminAvatar
                          sizeClass="h-8 w-8"
                          alt={reply.authorName}
                        />
                      ) : (
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)]">
                          <AvatarThumb
                            authorName={reply.authorName}
                            avatarUrl={reply.avatarUrl}
                            sizeClass="h-full w-full"
                            textClass="text-[11px]"
                            broken={Boolean(
                              reply.avatarUrl && brokenUrls[reply.avatarUrl]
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
                            <AdminAuthorName
                              name={reply.authorName}
                              className="text-[13.5px]"
                            />
                          ) : (
                            <span className="truncate text-[13.5px] font-bold text-[var(--text-ink)]">
                              {reply.authorName}
                            </span>
                          )}

                          {reply.replyToAuthor && (
                            <span className="font-ea-mono inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--accent)]">
                              <CornerDownRight
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                              @{reply.replyToAuthor}
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                          {reply.isAdmin ? (
                            <AdminRoleBadge label={labels.adminRoleLabel} compact />
                          ) : (
                            <VisitorRoleChip label={labels.visitorRoleLabel} compact />
                          )}

                          {replyTimestamp && (
                            <time
                              dateTime={reply.createdAt}
                              className="font-ea-mono text-[10px] tracking-[0.06em] text-[var(--text-muted)] uppercase"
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
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </PopoverPrimitive.Trigger>
                        <PopoverPrimitive.Portal>
                          <PopoverPrimitive.Content
                            side="bottom"
                            align="end"
                            sideOffset={6}
                            collisionPadding={{ top: 96, bottom: 16, left: 12, right: 12 }}
                            className="z-[90] w-40 rounded-[14px] border border-[var(--border-line)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-ink)] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.34)] backdrop-blur-xl"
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
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{labels.adminDeleteAction}</span>
                            </button>
                          </PopoverPrimitive.Content>
                        </PopoverPrimitive.Portal>
                      </PopoverPrimitive.Root>
                    )}
                  </div>

                  <div className="mt-2 pl-[42px] text-[14px] leading-[1.58] text-[var(--text-ink)] whitespace-pre-wrap break-words">
                    {formatCleanCommentMessage(reply.message)}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-[42px]">
                    <div className="flex flex-wrap items-center gap-2">
                      {renderReactions?.(reply)}

                      <button
                        type="button"
                        data-testid={`comment-reply-btn-${reply.id}`}
                        onClick={() => onToggleReply?.(reply)}
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-medium text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <Reply
                          className="h-3 w-3 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>{labels.replyBtn}</span>
                      </button>
                    </div>

                    {!isAdminVerified && replyCanDeleteVisitor && !replyConfirming && (
                      <button
                        type="button"
                        data-testid={`comment-delete-btn-${reply.id}`}
                        onClick={() => onRequestDelete?.(reply)}
                        className="font-ea-mono inline-flex h-7 items-center gap-1 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-2.5 text-[10.5px] font-semibold tracking-[0.04em] text-[var(--rx-active-ink,var(--accent))] uppercase transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>{labels.deleteBtn}</span>
                      </button>
                    )}
                  </div>

                  {replyCanShowDeleteConfirm && replyConfirming && (
                    <div
                      role="alertdialog"
                      aria-label={labels.deleteConfirmTitle}
                      data-testid={`comment-delete-confirm-${reply.id}`}
                      className="mt-2.5 ml-[42px] flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-3 py-2"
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
                          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-ink)] transition-colors hover:bg-[var(--bg-page)]"
                        >
                          {labels.deleteConfirmCancel}
                        </button>
                        <button
                          type="button"
                          data-testid={`comment-delete-confirm-btn-${reply.id}`}
                          disabled={replyDeleting}
                          onClick={() => onConfirmDelete?.(reply)}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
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
        )}

        {activeReplyTargetComment && renderReplyComposer && (
          <div className={currentReplies.length > 0 ? "mt-3" : "mt-1"}>
            {renderReplyComposer(activeReplyTargetComment)}
          </div>
        )}
      </div>

      {/* Bottom hairline + Multi-comment Prev/Next navigation */}
      {threads.length > 1 ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)]/80 pt-4">
          <span className="font-ea-mono text-[11px] tracking-[0.04em] text-[var(--text-muted)]">
            {labels.clickHint}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="testimonial-prev-btn"
              onClick={handlePrev}
              aria-label={labels.previousLabel}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)] text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="testimonial-next-btn"
              onClick={handleNext}
              aria-label={labels.nextLabel}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-line)] bg-[var(--bg-page)] text-[var(--text-ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className="mt-5 border-t border-[var(--border-line)]/70"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default CleanTestimonial;
