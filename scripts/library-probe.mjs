// Runs inside a Library preview (see library-thumbs.mjs) and returns the layout mistakes it can measure.
// Written as one self-contained function: it is sent to the page as text.
// What it catches, all seen for real: an icon pushed off centre by the browser's default button padding, a row that
// grows past its sidebar because a hidden label still has a width, and a page that scrolls sideways.
export function probe() {
  const out = [];
  const name = (el) => `${el.tagName.toLowerCase()}${el.classList.length ? `.${el.classList[0]}` : ''}${el.getAttribute('aria-label') ? ` "${el.getAttribute('aria-label')}"` : ''}`;
  const root = document.querySelector('.preview-root');
  for (const el of root.querySelectorAll('button, a[href], [role="tab"], [role="checkbox"]')) {
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    // 1. An icon on its own sits in the middle of its button.
    const seen = (n) => { for (let x = n.parentElement; x !== el.parentElement; x = x.parentElement) if (getComputedStyle(x).opacity === '0') return false; return true; };
    const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let text = false;
    while (!text && words.nextNode()) text = !!words.currentNode.data.trim() && seen(words.currentNode);
    const svgs = el.querySelectorAll('svg');
    if (!text && svgs.length === 1) {
      const svg = svgs[0];
      const s = svg.getBoundingClientRect();
      const dx = s.x + s.width / 2 - (box.x + box.width / 2), dy = s.y + s.height / 2 - (box.y + box.height / 2);
      if (Math.abs(dx) > 0.75 || Math.abs(dy) > 0.75) out.push(`icon is ${Math.abs(dx) > 0.75 ? `${dx.toFixed(1)}px sideways` : `${dy.toFixed(1)}px up or down`} off centre in ${name(el)} (add padding: 0)`);
    }
    // 2. A control stays inside everything that holds it, up to the first part that scrolls or clips on purpose.
    for (let kid = el, up = el.parentElement; up && up !== root; kid = up, up = up.parentElement) {
      if (['absolute', 'fixed'].includes(getComputedStyle(kid).position)) break;
      if (getComputedStyle(up).overflowX !== 'visible') break;
      const k = kid.getBoundingClientRect(), p = up.getBoundingClientRect();
      if (p.width && (k.right > p.right + 1 || k.left < p.left - 1)) { out.push(`${name(el)} is ${Math.round(Math.max(k.right - p.right, p.left - k.left))}px wider than ${name(up)} (a grid needs minmax(0, 1fr))`); break; }
    }
  }
  // 3. The page never scrolls sideways.
  const extra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (extra > 1) out.push(`the page scrolls ${extra}px sideways`);
  return [...new Set(out)];
}
