/** Keep visible identity effects on one timeline, without animating off-screen rows. */
const NAMES = new Set(['ea-admin-shimmer', 'ea-public-ring-sweep', 'ea-studio-card-edge']);
type State = { visible: boolean; animations: Set<Animation> };

export function syncProfileShimmers(): void {
  if (typeof document === 'undefined' || !document.body || !('getAnimations' in Element.prototype)) return;
  const tracked = new Map<Element, State>();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasObserver = typeof IntersectionObserver !== 'undefined';
  const apply = (element: Element, state: State) => {
    const active = state.visible && !document.hidden && !motion.matches;
    for (const animation of state.animations) {
      if (animation.playState === 'idle') { state.animations.delete(animation); continue; }
      if (!active) {
        if (animation.playState !== 'paused') animation.pause();
        continue;
      }
      if (animation.playState === 'paused') animation.play();
      const align = () => {
        if (element.isConnected && state.visible && !document.hidden && !motion.matches && animation.playState === 'running') {
          animation.startTime = 0;
        }
      };
      if (animation.pending || animation.startTime === null) animation.ready.then(align).catch(() => {});
      else align();
    }
  };
  const observer = hasObserver ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = tracked.get(entry.target);
      if (!state || state.visible === entry.isIntersecting) continue;
      state.visible = entry.isIntersecting;
      apply(entry.target,state);
    }
  }, {rootMargin:'40px'}) : null;
  const forget = (element: Element) => {
    observer?.unobserve(element);
    tracked.delete(element);
  };
  // CSS animationstart identifies the exact element. No full-page selector scans or JS frame loops.
  document.addEventListener('animationstart', event => {
    if (!NAMES.has(event.animationName) || !(event.target instanceof Element)) return;
    const element = event.target;
    let state = tracked.get(element);
    if (!state) {
      state = {visible: !hasObserver, animations: new Set()};
      tracked.set(element,state);
      observer?.observe(element);
    }
    for (const animation of element.getAnimations()) {
      if (NAMES.has((animation as CSSAnimation).animationName)) state.animations.add(animation);
    }
    apply(element,state);
  });
  document.addEventListener('animationcancel', event => {
    if (!NAMES.has(event.animationName) || !(event.target instanceof Element)) return;
    const state = tracked.get(event.target);
    if (!state) return;
    for (const animation of state.animations) if (animation.playState === 'idle') state.animations.delete(animation);
    if (!state.animations.size) forget(event.target);
  });
  // Removed reply rows are released without reading or traversing newly mounted page content.
  const removalObserver = new MutationObserver(records => {
    if (!tracked.size || !records.some(record => record.removedNodes.length)) return;
    for (const [element] of tracked) if (!element.isConnected) forget(element);
  });
  removalObserver.observe(document.body,{childList:true,subtree:true});
  const refresh = () => {
    for (const [element,state] of tracked) {
      if (element.isConnected) apply(element,state);
      else forget(element);
    }
  };
  document.addEventListener('visibilitychange',refresh);
  motion.addEventListener?.('change',refresh);
}
