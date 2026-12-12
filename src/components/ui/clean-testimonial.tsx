"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  MessageCircle,
  Reply,
} from "lucide-react";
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
  cursorNextLabel: string;
  replyBtnLabel: string;
  repliesCountSingle: string;
  repliesCountPlural: string;
  showRepliesLabel: string;
  hideRepliesLabel: string;
  noRepliesYetLabel: string;
}

export interface CleanTestimonialProps {
  threads: CommentThread[];
  activeId?: string | null;
  onActiveIdChange?: (id: string) => void;
  activeReplyTarget?: { rootId: string; replyToAuthor: string } | null;
  onStartReply?: (rootComment: VisitorComment, replyToAuthor: string) => void;
  renderReplyComposer?: (rootComment: VisitorComment) => React.ReactNode;
  locale: string;
  labels: CleanTestimonialLabels;
  renderReactions?: (item: VisitorComment) => React.ReactNode;
}

function usePreloadImages(urls: (string | null)[]) {
  useEffect(() => {
    urls.forEach((src) => {
      if (!src) return;
      const img = new Image();
      img.src = src;
    });
  }, [urls]);
}

function SplitText({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.split("\n");
  let wordCounter = 0;

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => {
        const tokens = line.length > 0 ? line.split(/( +)/) : [];
        return (
          <React.Fragment key={`line-${lineIdx}`}>
            {tokens.map((token, tokenIdx) => {
              if (/^ +$/.test(token)) {
                return <React.Fragment key={`sp-${lineIdx}-${tokenIdx}`}>{token}</React.Fragment>;
              }
              if (!token) return null;
              const currentIndex = wordCounter++;
              return (
                <motion.span
                  key={`w-${lineIdx}-${tokenIdx}`}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    duration: 0.32,
                    delay: Math.min(currentIndex * 0.018, 0.38),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block max-w-full break-words"
                >
                  {token}
                </motion.span>
              );
            })}
            {lineIdx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </span>
  );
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
        onError={onBroken}
        className={`${sizeClass} rounded-full object-cover grayscale-[15%] transition-all duration-300`}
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

function formatCommentTimestamp(iso: string, locale: string, justNowLabel: string): string {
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

export function CleanTestimonial({
  threads,
  activeId,
  onActiveIdChange,
  activeReplyTarget,
  onStartReply,
  renderReplyComposer,
  locale,
  labels,
  renderReactions,
}: CleanTestimonialProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isInteractiveHover, setIsInteractiveHover] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [collapsedThreads, setCollapsedThreads] = useState<Record<string, boolean>>({});
  const [finePointer, setFinePointer] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      setFinePointer(window.matchMedia("(pointer: fine)").matches);
    }
  }, []);

  const allUrls = React.useMemo(
    () =>
      threads.flatMap((t) => [
        t.root.avatarUrl,
        ...t.replies.map((reply) => reply.avatarUrl),
      ]),
    [threads]
  );
  usePreloadImages(allUrls);

  const resolvedIndex = React.useMemo(() => {
    if (threads.length === 0) return 0;
    if (activeId) {
      const idx = threads.findIndex((t) => t.root.id === activeId);
      if (idx >= 0) return idx;
    }
    return Math.min(internalIndex, threads.length - 1);
  }, [threads, activeId, internalIndex]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 250 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    },
    [mouseX, mouseY]
  );

  const selectIndex = useCallback(
    (nextIdx: number) => {
      if (threads.length === 0) return;
      const bounded = ((nextIdx % threads.length) + threads.length) % threads.length;
      setInternalIndex(bounded);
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

  if (threads.length === 0) {
    return (
      <div
        data-testid="comments-empty-state"
        className="w-full rounded-[4px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/70 px-6 py-12 text-center sm:px-10 sm:py-16"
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
  const currentComment = currentThread.root;
  const replies = currentThread.replies;
  const isComposerOpen = activeReplyTarget?.rootId === currentComment.id;
  const isThreadCollapsed = Boolean(collapsedThreads[currentComment.id]) && !isComposerOpen;

  const timestampText = formatCommentTimestamp(
    currentComment.createdAt,
    locale,
    labels.justNowLabel
  );
  const visibleStrip = threads.slice(0, 7);

  const replySummaryLabel =
    replies.length === 0
      ? labels.noRepliesYetLabel
      : replies.length === 1
        ? labels.repliesCountSingle
        : labels.repliesCountPlural.replace("{count}", String(replies.length));

  const triggerReply = (targetAuthor: string) => {
    setCollapsedThreads((prev) => ({ ...prev, [currentComment.id]: false }));
    onStartReply?.(currentComment, targetAuthor);
  };

  return (
    <div
      ref={containerRef}
      data-testid="clean-testimonial-card"
      className={`relative w-full rounded-[4px] border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 shadow-[0_18px_42px_-24px_rgba(0,0,0,0.28)] sm:p-10 ${
        threads.length > 1 && finePointer ? "cursor-pointer" : ""
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsInteractiveHover(false);
      }}
      onMouseMove={handleMouseMove}
      onClick={handleNext}
    >
      {/* Magnetic cursor follower on desktop fine pointers */}
      {finePointer && threads.length > 1 && (
        <motion.div
          className="pointer-events-none absolute z-30 hidden sm:block"
          style={{
            x: cursorX,
            y: cursorY,
            translateX: "-50%",
            translateY: "-50%",
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: isHovered && !isInteractiveHover ? 1 : 0,
            scale: isHovered && !isInteractiveHover ? 1 : 0.8,
          }}
          transition={{ duration: 0.18 }}
        >
          <div className="flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase shadow-md backdrop-blur-sm">
            <span>{labels.cursorNextLabel}</span>
            <span aria-hidden="true">→</span>
          </div>
        </motion.div>
      )}

      {/* Top row: stacked avatar strip + index indicator */}
      <div className="mb-7 flex items-center justify-between gap-4">
        <div
          className="flex items-center gap-3"
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => setIsInteractiveHover(true)}
          onMouseLeave={() => setIsInteractiveHover(false)}
        >
          <div className="flex -space-x-2">
            {visibleStrip.map((thread, i) => {
              const item = thread.root;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  aria-label={`${item.authorName}`}
                  title={item.authorName}
                  onClick={() => selectIndex(i)}
                  className={`relative rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    i === resolvedIndex
                      ? "z-10 scale-110"
                      : "opacity-55 hover:opacity-90"
                  }`}
                  animate={{
                    scale: i === resolvedIndex ? 1.08 : 0.94,
                  }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="h-8 w-8 overflow-hidden rounded-full border-2 border-[var(--bg-surface)]">
                    <AvatarThumb
                      authorName={item.authorName}
                      avatarUrl={item.avatarUrl}
                      sizeClass="h-full w-full"
                      textClass="text-[10px]"
                      broken={Boolean(item.avatarUrl && brokenUrls[item.avatarUrl])}
                      onBroken={() => {
                        if (item.avatarUrl) {
                          setBrokenUrls((prev) => ({ ...prev, [item.avatarUrl!]: true }));
                        }
                      }}
                    />
                  </div>
                  {i === resolvedIndex && (
                    <motion.div
                      layoutId="activeVisitorAvatarRing"
                      className="pointer-events-none absolute -inset-0.5 rounded-full ring-2 ring-[var(--accent)]/65"
                      transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
          {threads.length > visibleStrip.length && (
            <span className="font-ea-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              +{threads.length - visibleStrip.length}
            </span>
          )}
        </div>

        <div className="font-ea-mono flex items-center gap-1.5 text-xs tracking-[0.14em] text-[var(--text-muted)] tabular-nums">
          <span className="font-semibold text-[var(--text-ink)]">
            {String(resolvedIndex + 1).padStart(2, "0")}
          </span>
          <span className="text-[var(--text-muted)]/55">/</span>
          <span>{String(threads.length).padStart(2, "0")}</span>
        </div>
      </div>

      {/* Main quote (selectable for reading) */}
      <div className="relative min-h-[88px] sm:min-h-[104px]">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={currentComment.id}
            data-testid="active-comment-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            className="font-ea-sans text-[19px] leading-[1.55] font-light tracking-[-0.01em] text-[var(--text-ink)] whitespace-pre-wrap select-text sm:text-[23px]"
          >
            <SplitText text={currentComment.message} />
          </motion.blockquote>
        </AnimatePresence>
      </div>

      {/* Author signature + Reactions + Primary Reply trigger */}
      <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={`author-${currentComment.id}`}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-4"
          >
            <div className="relative shrink-0">
              <div className="h-12 w-12 overflow-hidden rounded-full border border-[var(--border-line)]">
                <AvatarThumb
                  authorName={currentComment.authorName}
                  avatarUrl={currentComment.avatarUrl}
                  sizeClass="h-full w-full"
                  textClass="text-[15px]"
                  broken={Boolean(
                    currentComment.avatarUrl && brokenUrls[currentComment.avatarUrl]
                  )}
                  onBroken={() => {
                    if (currentComment.avatarUrl) {
                      setBrokenUrls((prev) => ({
                        ...prev,
                        [currentComment.avatarUrl!]: true,
                      }));
                    }
                  }}
                />
              </div>
              <motion.div
                className="pointer-events-none absolute -inset-1 rounded-full border border-[var(--accent)]/35"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
              />
            </div>

            <div className="h-7 w-[2px] shrink-0 bg-[var(--accent)]/60" aria-hidden="true" />

            <div className="min-w-0">
              <div
                data-testid="active-comment-author"
                className="truncate text-[15px] font-semibold tracking-tight text-[var(--text-ink)]"
              >
                {currentComment.authorName}
              </div>
              <div className="font-ea-mono mt-0.5 text-[11px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
                <span>{labels.visitorRoleLabel}</span>
                {timestampText && <span> — {timestampText}</span>}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div
          className="flex flex-wrap items-center gap-2.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => setIsInteractiveHover(true)}
          onMouseLeave={() => setIsInteractiveHover(false)}
        >
          {renderReactions?.(currentComment)}

          {onStartReply && (
            <button
              type="button"
              data-testid="reply-root-btn"
              onClick={() => triggerReply(currentComment.authorName)}
              aria-expanded={isComposerOpen}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isComposerOpen
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--rx-active-ink,var(--accent))]"
                  : "border-[var(--border-line)] bg-[var(--bg-page)] text-[var(--text-ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              }`}
            >
              <Reply className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{labels.replyBtnLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Animated subtle progress bar */}
      <div className="mt-7 h-px w-full overflow-hidden bg-[var(--border-line)]">
        <motion.div
          className="h-full bg-[var(--accent)]"
          initial={{ width: "0%" }}
          animate={{
            width: `${((resolvedIndex + 1) / threads.length) * 100}%`,
          }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Chat-Style Discussion Thread + Inline Reply Composer */}
      <div
        data-testid="comment-thread-panel"
        className="mt-5 cursor-auto select-text"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setIsInteractiveHover(true)}
        onMouseLeave={() => setIsInteractiveHover(false)}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <MessageCircle className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span data-testid="thread-reply-summary" className="font-ea-mono tracking-[0.04em]">
              {replySummaryLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {replies.length > 0 && (
              <button
                type="button"
                data-testid="toggle-replies-btn"
                onClick={() =>
                  setCollapsedThreads((prev) => ({
                    ...prev,
                    [currentComment.id]: !isThreadCollapsed,
                  }))
                }
                aria-expanded={!isThreadCollapsed}
                className="font-ea-mono inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>
                  {isThreadCollapsed ? labels.showRepliesLabel : labels.hideRepliesLabel}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isThreadCollapsed ? "" : "rotate-180"
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>

        {/* Chronological chat bubbles */}
        <AnimatePresence initial={false}>
          {!isThreadCollapsed && replies.length > 0 && (
            <motion.div
              data-testid="comment-replies-thread"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 space-y-3 border-l border-[var(--border-line)] pl-3.5 sm:pl-5"
            >
              {replies.map((reply) => {
                const replyTimestamp = formatCommentTimestamp(
                  reply.createdAt,
                  locale,
                  labels.justNowLabel
                );
                const isTargeted =
                  isComposerOpen && activeReplyTarget?.replyToAuthor === reply.authorName;

                return (
                  <motion.article
                    key={reply.id}
                    data-testid="comment-reply-item"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-[10px] border px-3.5 py-3 transition-colors sm:px-4 ${
                      isTargeted
                        ? "border-[var(--accent)]/55 bg-[var(--bg-page)]"
                        : "border-[var(--border-line)] bg-[var(--bg-page)]/80 hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-[var(--border-line)]">
                          <AvatarThumb
                            authorName={reply.authorName}
                            avatarUrl={reply.avatarUrl}
                            sizeClass="h-full w-full"
                            textClass="text-[10px]"
                            broken={Boolean(reply.avatarUrl && brokenUrls[reply.avatarUrl])}
                            onBroken={() => {
                              if (reply.avatarUrl) {
                                setBrokenUrls((prev) => ({ ...prev, [reply.avatarUrl!]: true }));
                              }
                            }}
                          />
                        </div>

                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span
                            data-testid="reply-item-author"
                            className="truncate text-[13.5px] font-semibold text-[var(--text-ink)]"
                          >
                            {reply.authorName}
                          </span>

                          {reply.replyToAuthor && (
                            <span className="font-ea-mono inline-flex items-center gap-1 text-[11px] text-[var(--rx-active-ink,var(--accent))]">
                              <CornerDownRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">@{reply.replyToAuthor}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {replyTimestamp && (
                        <span className="font-ea-mono shrink-0 pt-0.5 whitespace-nowrap text-[10.5px] tracking-[0.04em] text-[var(--text-muted)] tabular-nums">
                          {replyTimestamp}
                        </span>
                      )}
                    </div>

                    <p
                      data-testid="reply-item-message"
                      className="font-ea-sans mt-2 pl-0 text-[14px] leading-[1.58] text-[var(--text-ink)] whitespace-pre-wrap break-words sm:pl-9.5"
                    >
                      {reply.message}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-0 sm:pl-9.5">
                      <div>{renderReactions?.(reply)}</div>

                      {onStartReply && (
                        <button
                          type="button"
                          data-testid="reply-to-reply-btn"
                          onClick={() => triggerReply(reply.authorName)}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-[4px] px-2 py-1 text-[11.5px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <Reply className="h-3 w-3" aria-hidden="true" />
                          <span>{labels.replyBtnLabel}</span>
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Inline Reply Composer */}
        <AnimatePresence>
          {isComposerOpen && renderReplyComposer && (
            <motion.div
              key={`composer-${currentComment.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {renderReplyComposer(currentComment)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom footer hint & accessible Prev/Next buttons */}
      <div
        className="mt-5 flex items-center justify-between gap-4 border-t border-[var(--border-line)]/70 pt-4"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setIsInteractiveHover(true)}
        onMouseLeave={() => setIsInteractiveHover(false)}
      >
        <p className="font-ea-mono text-[10.5px] tracking-[0.14em] text-[var(--text-muted)]/75 uppercase">
          {threads.length > 1 ? labels.clickHint : ""}
        </p>

        {threads.length > 1 && (
          <div className="flex items-center gap-1.5">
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
        )}
      </div>
    </div>
  );
}

export default CleanTestimonial;
