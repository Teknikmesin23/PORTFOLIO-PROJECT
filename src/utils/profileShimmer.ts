/** Share one document-timeline phase across every visible identity shimmer. */
const NAME = 'ea-admin-shimmer';
const SELECTOR = '.ea-admin-shimmer-text,.ea-moderator-name,.ms-moderator-name,.studio-account-name>span,.pr-message.role-moderator .private-room-author strong';

export function syncProfileShimmers(): void {
  if (typeof document === 'undefined' || !document.body || !('getAnimations' in Element.prototype)) return;
  const seen = new WeakSet<Animation>();
  const pending = new Set<Element>();
  let frame = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const sync = () => {
    frame = 0;
    if (motion.matches) { pending.clear(); return; }
    for (const element of pending) {
      if (!element.isConnected) continue;
      for (const animation of element.getAnimations()) {
        if ((animation as CSSAnimation).animationName !== NAME || seen.has(animation)) continue;
        seen.add(animation);
        // A dynamically mounted reply, header, or chat message joins the same clock.
        // Do not run a JS animation loop; the browser interpolates CSS each frame.
        const align = () => {
          if (element.isConnected && animation.playState === 'running') animation.startTime = 0;
        };
        if (animation.startTime !== null) align();
        else animation.ready.then(align).catch(() => {});
      }
    }
    pending.clear();
  };
  const collect = (node: Node) => {
    if (!(node instanceof Element)) return;
    if (node.matches(SELECTOR)) pending.add(node);
    node.querySelectorAll(SELECTOR).forEach(el => pending.add(el));
  };
  const queue = () => {
    if (pending.size && !frame) frame = requestAnimationFrame(sync);
  };
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(collect);
      else if (record.target instanceof Element) {
        // Only inspect the changed identity, not unrelated large layout subtrees.
        if (record.target.matches(SELECTOR)) pending.add(record.target);
      }
    }
    queue();
  });
  observer.observe(document.body, {childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  document.addEventListener('animationstart', event => {
    if (event.animationName !== NAME || !(event.target instanceof Element)) return;
    pending.add(event.target); queue();
  });
  motion.addEventListener?.('change', () => { collect(document.body); queue(); });
  collect(document.body); queue();
}
