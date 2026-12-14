// Page controllers own selection. The lens follows the same accessible state.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function mountLens(group) {
  const items = [...group.querySelectorAll(':scope > button, :scope > a')];
  if (!items.length) return;
  const navigation = group.dataset.glassGroup === 'navigation';
  const selected = () => items.find(item => item.matches('[aria-pressed="true"], [aria-selected="true"]'));
  const lens = document.createElement('span');
  lens.className = 'glass-lens';
  lens.setAttribute('aria-hidden', 'true');
  group.append(lens);

  let current;
  let motion;
  function place(item, animate) {
    if (!item || !item.offsetWidth) return;
    const previous = lens.getBoundingClientRect();
    const moving = Boolean(current && current !== item && animate && !reducedMotion.matches);
    current = item;
    motion?.cancel();
    const x = item.offsetLeft, y = item.offsetTop;
    const end = 'translate(' + x + 'px,' + y + 'px)';
    Object.assign(lens.style, {width: item.offsetWidth + 'px', height: item.offsetHeight + 'px', transform: end});
    group.dataset.glassReady = '';
    if (navigation) {
      for (const link of items) link.toggleAttribute('data-glass-target', link === item);
    }
    if (!moving || !lens.animate) return;
    const target = lens.getBoundingClientRect();
    const dx = previous.left + previous.width / 2 - target.left - target.width / 2;
    const dy = previous.top + previous.height / 2 - target.top - target.height / 2;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const frame = (fraction, sx, sy) => end + ' translate(' + dx * fraction + 'px,' + dy * fraction + 'px) scale(' + sx + ',' + sy + ')';
    motion = lens.animate([
      {transform: frame(1, previous.width / target.width, previous.height / target.height)},
      {transform: frame(.50, horizontal ? 1.22 : .95, horizontal ? .95 : 1.22), offset: .36},
      {transform: frame(-.035, horizontal ? .97 : 1.02, horizontal ? 1.02 : .97), offset: .76},
      {transform: end}
    ], {duration: 540, easing: 'cubic-bezier(.25,.65,.32,1)'});
  }
  const initial = () => navigation ? items[0] : selected();
  if (navigation) {
    for (const item of items) {
      for (const event of ['pointerenter', 'focus', 'pointerdown']) {
        item.addEventListener(event, () => {
          if (current !== item) place(item, true);
        });
      }
    }
    const restore = () => place(items.find(item => item === document.activeElement) || items[0], true);
    group.addEventListener('pointerleave', restore);
    group.addEventListener('focusout', () => queueMicrotask(restore));
  } else {
    new MutationObserver(() => {
      const next = selected();
      if (next !== current) place(next, true);
    }).observe(group, {subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-selected']});
  }
  place(initial(), false);
  const resize = new ResizeObserver(() => place(current || initial(), false));
  for (const element of [group, ...items]) resize.observe(element);
  reducedMotion.addEventListener('change', () => place(current || initial(), false));
}
document.querySelectorAll('[data-glass-group]').forEach(mountLens);
