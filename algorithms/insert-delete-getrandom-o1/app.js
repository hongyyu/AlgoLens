/* What is special about the input and the tabs of Insert Delete GetRandom O(1). The rest is in ../shared/inputs.js. */
const value = number({ low: -99, high: 999 });
// n calls about a few numbers, so many of them are there already, or gone. getRandom only comes if there is a number
function some(pick, n, first = [], pool = Array.from({ length: 5 }, () => pick(1, 30))) {
  const list = first.slice(0, n), there = new Set;
  for (const [name, x] of list) if (name === 'insert') there.add(x); else there.delete(x);
  while (list.length < n) {
    const what = pick(0, 9), x = pool[pick(0, pool.length - 1)];
    if (what < 5 || !there.size) { list.push(['insert', x]); there.add(x); } else if (what < 8) { const y = pick(0, 3) ? [...there][pick(0, there.size - 1)] : x; list.push(['remove', y]); there.delete(y); } else list.push(['getRandom']);
  }
  return { list };
}
const apart = pick => { const a = pick(1, 9); return [a, a + pick(10, 15), a + pick(20, 25)]; };
page({
  keep: 'insert-delete-getrandom-visualizer',
  start: { kind: 'swap', list: [['insert', 4], ['insert', 7], ['insert', 2], ['remove', 4], ['getRandom'], ['insert', 9], ['remove', 9], ['insert', 9], ['remove', 2], ['getRandom']] },
  boxes: { list: calls({ least: 1, most: 14, names: { insert: value, remove: value, getRandom: null } }) },
  settle({ list }) {                                  // LeetCode promises that there is a number to pick
    const there = new Set;
    for (const [name, x] of list) {
      if (name === 'getRandom' && !there.size) return { box: 'list', why: 'getRandom comes when the set is empty. Insert a number before it.' };
      if (name === 'insert') there.add(x); else there.delete(x);
    }
  },
  fills: {
    random: (pick, n) => some(pick, n),
    first(pick, n) { const [a, b, c] = apart(pick); return some(pick, n, [['insert', a], ['insert', b], ['insert', c], ['remove', a], ['remove', c]], [a, b, c]); },        // the last number moves, and then it has to go too
    last(pick, n) { const [a, b, c] = apart(pick); return some(pick, n, [['insert', a], ['insert', b], ['remove', b], ['insert', b]], [a, b, c]); }                        // the last number goes and comes back
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, broken, work }) => kind === 'stale' || kind === 'back' ? broken ? 'Error' : right ? 'Right by luck' : 'Wrong' : `${count(work, 'look')} or moves`,
  readout: (s, { list }) => [s.call || 'RandomizedSet()', s.done, list.length, s.work, s.work === 1 ? 'look' : 'looks'],
  words: { val: 'greater', hole: 'greater', last: 'less', place: 'less' },
  midway({ steps }) {                                 // the mistake, or a hole that is filled
    const bad = steps.findIndex(s => s.bad), hole = steps.findIndex(s => s.lines[0] === 'move' || s.say.includes('move up'));
    return bad >= 0 ? bad : hole >= 0 ? hole : 1;
  }
});
