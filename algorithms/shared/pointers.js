/* For visualizers of two pointers, with board.js: left and right along a row of blocks, which its engine changes with to(). They can come from
   both ends, move apart, or go the same way as the two ends of a window. ids are the blocks, in the columns from col on. A pointer can also
   stand before the first or behind the last of them.
     lanes     the colours of what is before left, inside, and after right, and of the two themselves: both ends, or left and right
     to()      changes left, right or both, and what is seen of them
     size      how many places there are from left to right
     look()    for a step: a tray from left to right, and their names over the blocks
     keep()    for the longest window: remembers this one in best and kept if it is longer than all before it, and says if it is
     only()    for the last step: just the places from the first up to the second of these two are in colour */
const WINDOW = { before: DONE, inside: LESS, after: IN, left: LESS, right: GREATER };                 // what has joined is blue, and the newest is amber
const CLOSING = { before: DONE, inside: IN, after: DONE, ends: GREATER };                             // from both ends, and what lies outside is ruled out
const APART = { before: IN, inside: LESS, after: IN, ends: GREATER };                                  // from the middle outwards, and what lies inside fits

function makePair(tape, sheet, ids, { before, inside, after, ends, left = ends, right = ends }, { col = 0, row = 0, names = ['left', 'right'], tint = LESS } = {}) {
  const there = i => i >= 0 && i < ids.length;
  const pair = {
    left: 0, right: ids.length - 1, best: 0, kept: [0, 0],
    get size() { return Math.max(0, pair.right - pair.left + 1); },
    get ids() { return [...new Set([pair.left, pair.right])].filter(there).map(i => ids[i]); },
    paint() { ids.forEach((id, i) => { tape.at[id].lane = i < pair.left ? before : i > pair.right ? after : i === pair.right ? right : i === pair.left ? left : inside; }); },
    to(change) { Object.assign(pair, change); pair.paint(); },
    look: (lane = tint) => ({
      trays: pair.size ? { [sheet]: [[lane, col + pair.left, col + pair.right + 1, row]] } : {},
      tags: [[names[0], pair.left, left], [names[1], pair.right, right]].filter(([, i]) => there(i)).map(([name, i, lane]) => ({ name, cell: [sheet, col + i, row], side: 'up', lane, tier: name === names[0] ? 1 : 0 }))
    }),
    keep() { const more = pair.size > pair.best; if (more) { pair.best = pair.size; pair.kept = [pair.left, pair.right + 1]; } return more; },
    only([from, to], lane = LESS) {
      ids.forEach((id, i) => { tape.at[id].lane = i >= from && i < to ? lane : DONE; });
      return { tags: [], trays: from < to ? { [sheet]: [[lane, col + from, col + to, row]] } : {}, ids: from < to ? ids.slice(from, to) : null };
    }
  };
  return pair;
}
