/* What is special about the input and the tabs of Pacific Atlantic Water Flow. The rest is in ../shared/inputs.js. */
const heights = (m, n, high) => Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => high(r, c)));
page({
  keep: 'pacific-atlantic-water-flow-visualizer',
  start: { kind: 'oceans', list: [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]] },
  boxes: { list: matrix({ most: 6, low: 0, high: 99 }) },
  fills: {
    random: (pick, n) => ({ list: heights(n, n, () => pick(1, 9)) }),
    peak: (pick, n) => ({ list: heights(n, n, (r, c) => 1 + Math.min(r, c, n - 1 - r, n - 1 - c) * 3 + pick(0, 2)) }),            // the middle is the highest
    flat: (pick, n) => ({ list: heights(n, n, () => pick(4, 5)) })
  },
  size: ({ list }) => Math.max(list.length, list[0].length),
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'oceans' || kind === 'each' ? count(answer.length, 'cell') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`pacificAtlantic(${list.length} × ${list[0].length})`, s.done, 2 * list.length * list[0].length, s.both, s.both === 1 ? 'cell' : 'cells'],
  words: { queue: 'less', west: 'less', east: 'less', place: 'greater', row: 'greater', col: 'greater', seen: 'less', both: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the middle of the search from the Atlantic
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.both >= (kind === 'each' ? 2 : 4));
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
