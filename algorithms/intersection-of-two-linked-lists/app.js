/* What is special about the input and the tabs of Intersection of Two Linked Lists. The rest is in ../shared/inputs.js. */
const part = numbers({ least: 0, most: 6, low: -999, high: 999 }), some = (pick, n) => Array.from({ length: n }, () => pick(1, 30));
page({
  keep: 'intersection-visualizer',
  start: { kind: 'swap', list: [4, 1], other: [5, 6, 1], shared: [8, 4, 5] },
  boxes: { list: part, other: part, shared: part },
  settle({ list, other, shared }, from) {             // neither list can be empty
    if (!shared.length && !(list.length && other.length)) return { box: from, why: `List ${list.length ? 'B' : 'A'} needs at least one node, of its own or shared.` };
  },
  fills: {
    meet(pick, n) { const c = pick(Math.max(1, n - 12), Math.min(6, n)), rest = n - c, a = pick(Math.max(0, rest - 6), Math.min(6, rest)); return { list: some(pick, a), other: some(pick, rest - a), shared: some(pick, c) }; },
    apart(pick, n) { const a = pick(Math.max(1, n - 6), Math.min(6, n - 1)); return { list: some(pick, a), other: some(pick, n - a), shared: [] }; },
    same(pick, n) {                                   // the nodes before the shared part have the same values in both lists
      const a = Math.max(1, Math.floor(n * .35)), list = some(pick, a);
      return { list, other: [...list], shared: some(pick, n - a * 2) };
    }
  },
  size: ({ list, other, shared }) => list.length + other.length + shared.length,
  run: trace,
  tab: ({ kind, list, shared, answer, right }) => `${answer < 0 ? 'null' : `Node ${[...list, ...shared][answer]}`}${kind === 'values' ? right ? ', right by luck' : ', wrong' : ''}`,
  readout: (s, { list, other, shared, walked }) => [`A = ${showList([...list, ...shared])}, B = ${showList([...other, ...shared])}`, s.walked, walked, 2, 'pointers'],
  words: { swap: { a: 'less', b: 'greater', headA: 'less', headB: 'greater' }, level: { headA: 'less', headB: 'greater' }, values: { headA: 'less', headB: 'greater' } },
  midway({ kind, steps }) {                           // the mistake, or the moment when one of them goes on with the other list
    const bad = steps.findIndex(s => s.bad), on = steps.findLastIndex(s => / goes on with list /.test(s.say)), moves = steps.flatMap((s, i) => s.lines[0] === 'a' ? i : []);
    return bad >= 0 ? bad : on >= 0 ? on : moves[Math.floor(moves.length / 2)] ?? 1;
  }
});
