/* For visualizers of heaps, with board.js: a binary heap that an engine can work the way Java does, drawn as a tree. Its items stand in the
   order in which java.util.PriorityQueue keeps them, where the children of place p are 2p + 1 and 2p + 2.
   An item is { ids } with whatever else the engine has to know about it, ids being its block, or its pile of blocks from the bottom up.
   before(a, b) says if a has to be nearer to the top than b. most is how many items there are at most, cols how wide the tree may be at
   least, and col where it starts, if there is something else on its sheet. */
function makeHeap(tape, sheet, before, { most = 1, cols = 0, col = 0, pitch = 1.25 } = {}) {
  const items = [], rows = Math.floor(Math.log2(Math.max(most, 1))) + 1, leaves = 2 ** (rows - 1), wide = Math.max(cols, leaves), gap = Math.min(1.6, wide / leaves), above = p => p - 1 >> 1;
  const seat = () => items.forEach(({ ids }, p) => {
    const row = Math.floor(Math.log2(p + 1)), across = 2 ** row, middle = col + wide / 2 - .5 + ((p + 1 - across + .5) / across - .5) * leaves * gap;
    ids.forEach((id, level) => Object.assign(tape.at[id], { sheet, row, col: middle, level }));
  });
  const swap = (a, b) => { [items[a], items[b]] = [items[b], items[a]]; return b; };
  const heap = {
    items, seat, room: { cols: wide, rows, pitch },                                       // room is how large its sheet has to be
    get size() { return items.length; }, get top() { return items[0]; },
    get ids() { return items.flatMap(({ ids }) => ids); },
    get edges() { return items.slice(1).map(({ ids }, p) => [items[p >> 1].ids[0], ids[0]]); },
    // offer() and poll() in two halves each, for engines that show both. rise() and sink() say in which place the item ends up
    push(item) { items.push(item); seat(); },
    rise() { let p = items.length - 1; while (p > 0 && before(items[p], items[above(p)])) p = swap(p, above(p)); seat(); return p; },
    take() { const [top] = items, last = items.pop(); if (items.length) items[0] = last; seat(); return top; },
    sink() {
      let p = 0;
      for (;;) {
        let child = p * 2 + 1;
        if (child + 1 < items.length && before(items[child + 1], items[child])) child++;
        if (child >= items.length || !before(items[child], items[p])) break;
        p = swap(p, child);
      }
      seat();
      return p;
    },
    offer(item) { heap.push(item); return heap.rise(); },
    poll() { const top = heap.take(); heap.sink(); return top; },
    text: show => `[${items.map(show).join(', ')}]`                                      // as Java writes it
  };
  return heap;
}
