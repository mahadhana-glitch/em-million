// Drag-or-tap controller shared by the card games.
//
//   const off = cardDrag(board, {
//     pick(el)            -> array of elements to carry (the card and the ones
//                            on top of it), or null if it can't be picked up
//     targetAt(x, y, els) -> a drop target id under the point, or null
//     drop(el, target)    -> true if the move happened (the game redraws)
//     tap(el)             -> called on a click/tap without a drag
//   });
//
// Mouse, pen and touch all use pointer events. Cards follow the pointer with
// a transform; if a drop is refused they slide back.
export function cardDrag(board, { pick, targetAt, drop, tap, onHover }) {
  let s = null; // { els, x0, y0, moved, id }
  const SLOP = 6;

  function down(e) {
    if (e.button > 0 || s) return;
    const el = e.target.closest('.cd');
    if (!el || !board.contains(el)) return;
    const els = pick(el);
    s = { el, els: els || [], x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId, canDrag: !!els };
    board.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0;
    const dy = e.clientY - s.y0;
    if (!s.moved) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      if (!s.canDrag) return;
      s.moved = true;
      s.els.forEach((c) => { c.classList.remove('returning'); c.classList.add('dragging'); });
    }
    e.preventDefault();
    s.els.forEach((c) => { c.style.transform = `translate(${dx}px, ${dy}px)`; });
    onHover?.(targetAt(e.clientX, e.clientY, s.els));
  }
  function up(e) {
    if (!s || e.pointerId !== s.id) return;
    const cur = s;
    s = null;
    onHover?.(null);
    if (!cur.moved) { tap(cur.el); return; }
    const target = targetAt(e.clientX, e.clientY, cur.els);
    cur.els.forEach((c) => c.classList.remove('dragging'));
    if (target != null && drop(cur.el, target)) return;
    cur.els.forEach((c) => { c.classList.add('returning'); c.style.transform = ''; });
  }
  function cancel(e) {
    if (!s || e.pointerId !== s.id) return;
    s.els.forEach((c) => { c.classList.remove('dragging'); c.style.transform = ''; });
    s = null;
    onHover?.(null);
  }
  board.addEventListener('pointerdown', down);
  board.addEventListener('pointermove', move);
  board.addEventListener('pointerup', up);
  board.addEventListener('pointercancel', cancel);
  return () => {
    board.removeEventListener('pointerdown', down);
    board.removeEventListener('pointermove', move);
    board.removeEventListener('pointerup', up);
    board.removeEventListener('pointercancel', cancel);
  };
}

/** Helper for targetAt: the topmost element under (x, y) with [data-drop],
 *  ignoring the cards being carried. */
export function dropTargetAt(x, y, carried, attr = 'drop') {
  for (const el of document.elementsFromPoint(x, y)) {
    if (carried.includes(el) || carried.some((c) => c.contains(el))) continue;
    const t = el.closest?.(`[data-${attr}]`);
    if (t) return t.dataset[attr];
  }
  return null;
}
