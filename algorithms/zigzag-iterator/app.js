/* What is special about the input and the tabs of Zigzag Iterator. The rest is in ../shared/inputs.js. */
const part = numbers({ least: 0, most: 8, low: -99, high: 999 }), some = (pick, n) => Array.from({ length: n }, () => pick(1, 30));
page({
  keep: 'zigzag-iterator-visualizer',
  start: { kind: 'queue', list: [1, 2], other: [3, 4, 5, 6] },
  boxes: { list: part, other: part },
  settle({ list, other }, from) {
    const all = list.length + other.length;
    if (!all) return { box: from, why: 'Type at least one number in one of the lists.' };
    if (all > 14) return { box: from, why: `Type up to 14 numbers in both lists together. These are ${all}.` };
  },
  fills: {
    random: (pick, n) => { const a = pick(Math.max(0, n - 8), Math.min(8, n)); return { list: some(pick, a), other: some(pick, n - a) }; },
    even: (pick, n) => ({ list: some(pick, Math.ceil(n / 2)), other: some(pick, Math.floor(n / 2)) }),
    uneven: (pick, n) => { const a = Math.max(n - 8, Math.floor(n / 4)); return { list: some(pick, a), other: some(pick, n - a) }; }
  },
  size: ({ list, other }) => list.length + other.length,
  run: trace,
  tab: ({ kind, answer, total }) => kind === 'queue' ? 'Works for more lists' : kind === 'turns' ? 'For two lists' : `${answer.length} of ${count(total, 'number')}, wrong`,
  readout: (s, { list, other, answer, total }) => [`v1 = ${showList(list)}, v2 = ${showList(other)}`, s.done, total, `[${answer.slice(0, s.done).slice(-4).join(',')}]`],
  words: { v1: 'less', i: 'less', v2: 'greater', j: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or a list that goes to the back of the queue
    const bad = steps.findIndex(s => s.bad), turns = steps.flatMap((s, i) => s.lines[0] === (kind === 'queue' ? 'back' : 'ret') ? i : []);
    return bad >= 0 ? bad : turns[Math.min(1, turns.length - 1)] ?? 1;
  }
});
