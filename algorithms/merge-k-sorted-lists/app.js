/* What is special about the input and the tabs of Merge k Sorted Lists. The rest is in ../shared/inputs.js. */
// n numbers dealt out to this many lists, at least one to each
function deal(pick, n, lists, value = () => pick(1, 20)) {
  const rows = Array.from({ length: lists }, () => [value()]);
  for (let i = lists; i < n; i++) rows[pick(0, lists - 1)].push(value());
  return rows.map(row => row.sort((a, b) => a - b));
}
page({
  keep: 'merge-k-sorted-lists-visualizer',
  start: { kind: 'heap', list: [[1, 4, 5], [1, 3, 4], [], [2, 6]] },
  boxes: { list: lists({ most: 6, all: 14, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: deal(pick, n, Math.min(n, pick(3, 4))) }),
    gaps(pick, n) { const rows = deal(pick, n, Math.min(n, pick(2, 4))); for (let i = pick(1, 2); i > 0; i--) rows.splice(pick(0, rows.length), 0, []); return { list: rows }; },            // with one or two empty lists
    long(pick, n) { const lists = Math.min(n, 4), rows = Array.from({ length: lists }, () => [pick(1, 20)]); while (rows.flat().length < n) rows[0].push(pick(1, 20)); rows[0].sort((a, b) => a - b); rows.splice(pick(0, lists - 1), 0, rows.shift()); return { list: rows }; }
  },
  size: ({ list }) => list.flat().length,
  run: trace,
  tab: ({ kind, right, looks, answer }) => kind === 'heap' || kind === 'pairs' ? count(looks, 'comparison') : answer === 'error' ? 'Error' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, nodes }) => [`lists = ${showRows(list)}`, s.done, nodes, s.looks, s.looks === 1 ? 'time' : 'times'],
  words: { node: 'greater', tail: 'greater', heap: 'less', head: 'less', lists: 'less', a: 'less', b: 'less' },
  midway({ steps }) {                                 // the mistake, or a few nodes in the result
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.lines[0] === 'next' && s.done === 3), pair = steps.findIndex(s => s.lines[0] === 'left' || s.lines[0] === 'right');
    return bad >= 0 ? bad : some >= 0 ? some : pair >= 0 ? pair + 2 : Math.min(2, steps.length - 1);
  }
});
