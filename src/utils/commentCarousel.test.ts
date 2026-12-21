import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUTOPLAY_ADMIN_MS,
  AUTOPLAY_VISITOR_MS,
  canAutoplayRun,
  computeCommentReadDurationMs,
  computeEffectiveHoverPause,
  computeRemainingMs,
  computeWrappedIndex,
  getVisibleAvatarStripIndices,
  resolveSwipeDirection,
  shouldIgnoreSwipeTarget,
  togglePauseLockState,
  type AutoplayGateState,
} from './commentCarousel.ts';
import { buildCommentThreads, upsertCommentSorted, type VisitorComment } from './comments.ts';

const baseGate: AutoplayGateState = {
  count: 5,
  isPageVisible: true,
  isExternallyPaused: false,
  isTouchActive: false,
  isHoverPaused: false,
  isPauseLocked: false,
  isReactionOpen: false,
  isMenuOpen: false,
  isConfirmingDelete: false,
};

function makeComment(overrides: Partial<VisitorComment> & { id: string }): VisitorComment {
  return {
    parentId: null,
    replyToAuthor: null,
    isDeleted: false,
    isAdmin: false,
    isPinned: false,
    pinnedAt: null,
    authorName: 'Visitor',
    message: 'Nice portfolio!',
    avatarUrl: null,
    reactions: { like: 0, love: 0, party: 0 },
    createdAt: '2026-12-14T10:00:00.000Z',
    ...overrides,
  };
}

test('computeCommentReadDurationMs returns exactly 5s for Admin and 3s for Visitor', () => {
  assert.equal(AUTOPLAY_ADMIN_MS, 5000);
  assert.equal(AUTOPLAY_VISITOR_MS, 3000);
  assert.equal(computeCommentReadDurationMs({ isAdmin: true }), 5000);
  assert.equal(computeCommentReadDurationMs({ isAdmin: false }), 3000);
  assert.equal(computeCommentReadDurationMs({}), 3000);
});

test('3 Admin comments (oldest to newest) always precede 2 Visitor comments with 5-5-5-3-3s wrap', () => {
  const admin1 = makeComment({
    id: 'c-admin-1',
    isAdmin: true,
    isPinned: false,
    authorName: 'Developer Project',
    createdAt: '2026-12-10T08:00:00.000Z',
  });
  const admin2 = makeComment({
    id: 'c-admin-2',
    isAdmin: true,
    isPinned: true,
    pinnedAt: '2026-12-15T12:00:00.000Z',
    authorName: 'Developer Project',
    createdAt: '2026-12-11T08:00:00.000Z',
  });
  const admin3 = makeComment({
    id: 'c-admin-3',
    isAdmin: true,
    isPinned: true,
    pinnedAt: '2026-12-16T12:00:00.000Z',
    authorName: 'Developer Project',
    createdAt: '2026-12-12T08:00:00.000Z',
  });
  const visitor1 = makeComment({
    id: 'c-v1',
    isAdmin: false,
    authorName: 'Raka',
    createdAt: '2026-12-14T10:00:00.000Z',
  });
  const visitor2 = makeComment({
    id: 'c-v2',
    isAdmin: false,
    authorName: 'Siti',
    createdAt: '2026-12-14T09:00:00.000Z',
  });
  const adminReplyOnVisitor = makeComment({
    id: 'c-admin-reply',
    parentId: 'c-v2',
    replyToAuthor: 'Siti',
    isAdmin: true,
    authorName: 'Developer Project',
    createdAt: '2026-12-14T11:00:00.000Z',
  });

  const threads = buildCommentThreads([
    visitor2,
    admin3,
    visitor1,
    admin2,
    adminReplyOnVisitor,
    admin1,
  ]);
  assert.deepEqual(
    threads.map((t) => t.root.id),
    ['c-admin-1', 'c-admin-2', 'c-admin-3', 'c-v1', 'c-v2']
  );
  // Admin reply stays inside its original Visitor thread
  assert.deepEqual(
    threads[4].replies.map((r) => r.id),
    ['c-admin-reply']
  );

  const visitedIds: string[] = [];
  const durations: number[] = [];
  let idx = 0;
  for (let step = 0; step < threads.length * 2; step += 1) {
    const active = threads[idx].root;
    visitedIds.push(active.id);
    durations.push(computeCommentReadDurationMs(active));
    idx = computeWrappedIndex(idx, 1, threads.length);
  }

  assert.deepEqual(visitedIds, [
    'c-admin-1',
    'c-admin-2',
    'c-admin-3',
    'c-v1',
    'c-v2',
    'c-admin-1',
    'c-admin-2',
    'c-admin-3',
    'c-v1',
    'c-v2',
  ]);
  assert.deepEqual(durations, [5000, 5000, 5000, 3000, 3000, 5000, 5000, 5000, 3000, 3000]);
  assert.equal(idx, 0);
});

test('computeRemainingMs preserves exact remaining duration across pauses', () => {
  assert.equal(computeRemainingMs(5000, 1000, 2750), 3250);
  assert.equal(computeRemainingMs(3250, null, 9999), 3250);
  assert.equal(computeRemainingMs(1200, 1000, 5000), 0);
  assert.equal(computeRemainingMs(0, 1000, 1200), 0);
});

test('shared pause lock supports double-click pause then Space resume while hovering', () => {
  // User hovers in -> hover pause activates
  assert.equal(computeEffectiveHoverPause(true, false), true);

  // User double-clicks inside card -> locks pause
  const locked = togglePauseLockState(false, true);
  assert.deepEqual(locked, { nextLocked: true, nextHoverSuppressedUntilLeave: false });
  assert.equal(
    canAutoplayRun({
      ...baseGate,
      isPauseLocked: locked.nextLocked,
      isHoverPaused: computeEffectiveHoverPause(true, locked.nextHoverSuppressedUntilLeave),
    }),
    false
  );

  // User presses Space to resume while cursor is STILL over the card
  const unlockedWhileHovering = togglePauseLockState(true, true);
  assert.deepEqual(unlockedWhileHovering, {
    nextLocked: false,
    nextHoverSuppressedUntilLeave: true,
  });
  const hoverAfterResume = computeEffectiveHoverPause(
    true,
    unlockedWhileHovering.nextHoverSuppressedUntilLeave
  );
  assert.equal(hoverAfterResume, false);
  assert.equal(
    canAutoplayRun({
      ...baseGate,
      isPauseLocked: unlockedWhileHovering.nextLocked,
      isHoverPaused: hoverAfterResume,
    }),
    true
  );

  // Once cursor leaves and re-enters, hover pause works normally again
  assert.equal(computeEffectiveHoverPause(false, false), false);
  assert.equal(computeEffectiveHoverPause(true, false), true);
});

test('resolveSwipeDirection always moves strictly one step or ignores taps/vertical scroll', () => {
  assert.equal(resolveSwipeDirection({ dx: -60, dy: 8 }), 1);
  assert.equal(resolveSwipeDirection({ dx: -520, dy: 12 }), 1);
  assert.equal(resolveSwipeDirection({ dx: 64, dy: -6 }), -1);
  assert.equal(resolveSwipeDirection({ dx: 400, dy: 0 }), -1);
  assert.equal(resolveSwipeDirection({ dx: -20, dy: 0 }), 0);
  assert.equal(resolveSwipeDirection({ dx: -50, dy: 90 }), 0);
  assert.equal(resolveSwipeDirection({ dx: 45, dy: 40 }), 0);
  assert.equal(resolveSwipeDirection({ dx: Number.NaN, dy: 0 }), 0);
});

test('shouldIgnoreSwipeTarget protects interactive elements and reply inputs', () => {
  assert.equal(shouldIgnoreSwipeTarget('BUTTON'), true);
  assert.equal(shouldIgnoreSwipeTarget('TEXTAREA'), true);
  assert.equal(shouldIgnoreSwipeTarget('INPUT'), true);
  assert.equal(shouldIgnoreSwipeTarget('A'), true);
  assert.equal(shouldIgnoreSwipeTarget('DIV', true, false), true);
  assert.equal(shouldIgnoreSwipeTarget('SPAN', false, true), true);
  assert.equal(shouldIgnoreSwipeTarget('BLOCKQUOTE', false, false), false);
});

test('computeWrappedIndex wraps smoothly forward and backward and handles 0/1 items', () => {
  assert.equal(computeWrappedIndex(0, 1, 3), 1);
  assert.equal(computeWrappedIndex(2, 1, 3), 0);
  assert.equal(computeWrappedIndex(0, -1, 3), 2);
  assert.equal(computeWrappedIndex(0, 1, 1), 0);
  assert.equal(computeWrappedIndex(0, -1, 0), 0);
});

test('getVisibleAvatarStripIndices keeps active avatar visible when thread count exceeds cap', () => {
  assert.deepEqual(getVisibleAvatarStripIndices(0, 0, 7), { indices: [], overflowCount: 0 });
  assert.deepEqual(getVisibleAvatarStripIndices(3, 1, 7), { indices: [0, 1, 2], overflowCount: 0 });

  const endWindow = getVisibleAvatarStripIndices(10, 9, 7);
  assert.equal(endWindow.indices.length, 7);
  assert.equal(endWindow.overflowCount, 3);
  assert.ok(endWindow.indices.includes(9));
});

test('canAutoplayRun pauses on touch, hover, lock, popovers, delete confirm, or hidden tab', () => {
  assert.equal(canAutoplayRun(baseGate), true);

  const blockers: Array<Partial<AutoplayGateState>> = [
    { count: 0 },
    { count: 1 },
    { isPageVisible: false },
    { isExternallyPaused: true },
    { isTouchActive: true },
    { isHoverPaused: true },
    { isPauseLocked: true },
    { isReactionOpen: true },
    { isMenuOpen: true },
    { isConfirmingDelete: true },
  ];

  for (const patch of blockers) {
    assert.equal(
      canAutoplayRun({ ...baseGate, ...patch }),
      false,
      `expected false for ${JSON.stringify(patch)}`
    );
  }
});

test('incoming realtime comment preserves currently active comment and re-sorts Admin oldest-first', () => {
  const adminOld = makeComment({
    id: 'c-admin-old',
    isAdmin: true,
    isPinned: true,
    pinnedAt: '2026-12-14T12:00:00.000Z',
    authorName: 'Developer Project',
    createdAt: '2026-12-14T08:00:00.000Z',
  });
  const second = makeComment({
    id: 'c-2',
    authorName: 'Raka',
    createdAt: '2026-12-14T10:00:00.000Z',
  });
  const third = makeComment({
    id: 'c-3',
    authorName: 'Siti',
    createdAt: '2026-12-14T09:00:00.000Z',
  });

  const activeId = 'c-2';
  const incomingVisitor = makeComment({
    id: 'c-new-visitor',
    authorName: 'Budi',
    createdAt: '2026-12-15T01:00:00.000Z',
  });
  const incomingAdmin = makeComment({
    id: 'c-new-admin',
    isAdmin: true,
    isPinned: true,
    authorName: 'Developer Project',
    createdAt: '2026-12-15T02:00:00.000Z',
  });
  const merged = upsertCommentSorted(
    upsertCommentSorted([second, third, adminOld], incomingVisitor),
    incomingAdmin
  );
  const updatedThreads = buildCommentThreads(merged);

  assert.deepEqual(
    updatedThreads.map((t) => t.root.id),
    ['c-admin-old', 'c-new-admin', 'c-new-visitor', 'c-2', 'c-3']
  );
  const preservedIndex = updatedThreads.findIndex((t) => t.root.id === activeId);
  assert.equal(preservedIndex, 3);
});
