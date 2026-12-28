/* What is special about the input and the tabs of Reverse Linked List II. The rest is in ../shared/inputs.js. */
const line = (pick, n) => Array.from({ length: n }, () => pick(1, 30));
page({
  keep: 'reverse-linked-list-ii-visualizer',
  start: { kind: 'front', list: [1, 2, 3, 4, 5], left: 2, right: 4 },
  boxes: { list: numbers({ least: 1, most: 12, low: -999, high: 999 }), left: number({ low: 1, high: 12 }), right: number({ low: 1, high: 12 }) },
  settle(next, from) {                                // 1 <= left <= right <= the number of nodes
    const n = next.list.length;
    if (from !== 'list' && next[from] > n) return { box: from, why: `${from} can be at most ${n}, because the list has ${count(n, 'node')}.` };
    if (from !== 'list' && next.left > next.right) return { box: from, why: `left has to be at most right. Now it is ${next.left}, and right is ${next.right}.` };
    next.right = Math.min(next.right, n); next.left = Math.min(next.left, next.right);
  },
  fills: {
    part: (pick, n) => { const [left, right] = [pick(1, n), pick(1, n)].sort((a, b) => a - b); return { list: line(pick, n), left, right }; },
    start: (pick, n) => ({ list: line(pick, n), left: 1, right: Math.max(Math.min(2, n), Math.ceil(n * .6)) }),
    all: (pick, n) => ({ list: line(pick, n), left: 1, right: n })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, correct, list, written }) => kind !== 'open' ? count(written, 'link written', 'links written') : correct ? 'Right by luck' : `${answer.length} of ${count(list.length, 'node')}, wrong`,
  readout: (s, { list, left, right, written }) => [`reverseBetween(${showList(list)}, ${left}, ${right})`, s.written, written, right - left + 1, right === left ? 'node' : 'nodes'],
  words: { front: { first: 'greater', moved: 'less' }, turn: { prev: 'less', cur: 'greater' }, open: { prev: 'less', cur: 'greater' } },
  midway({ kind, steps }) {                           // the mistake, or a node on its way to the front
    const bad = steps.findIndex(s => s.bad), points = steps.flatMap((s, i) => s.lines[0] === (kind === 'front' ? 'point' : 'turn') ? i : []);
    return bad >= 0 ? bad : points[Math.floor(points.length / 2)] ?? 2;
  }
});
