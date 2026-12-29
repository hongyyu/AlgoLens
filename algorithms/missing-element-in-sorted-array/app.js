/* What is special about the input and the tabs of Missing Element in Sorted Array. The rest is in ../shared/inputs.js. */
const REACH = 16;                                     // how far the answer can be from the first number, so that the line fits
const answerOf = ({ list, k }) => { let v = list[0]; for (let left = k; left; ) if (!list.includes(++v)) left--; return v; };
page({
  keep: 'missing-element-visualizer',
  start: { kind: 'search', list: [4, 5, 7, 9, 10, 13, 14], k: 4 },
  boxes: { list: numbers({ least: 1, most: 14, low: 1, high: 999, sorted: true }), k: number({ low: 1, high: 9 }) },
  settle(next, from) {                                // different numbers, on a line that is not too long
    const { list } = next, twice = list.find((v, i) => i && v === list[i - 1]), far = list.at(-1) - list[0];
    if (twice !== undefined) return { box: 'list', why: `${twice} is there twice. Use every number once.` };
    if (far > REACH) return { box: 'list', why: `The last number can be up to ${REACH} larger than the first. Here it is ${far} larger.` };
    if (answerOf(next) - list[0] <= REACH) return;
    if (from === 'k') return { box: 'k', why: `The answer can be up to ${REACH} larger than the first number, so k can be at most ${REACH - list.length + 1}.` };
    while (answerOf(next) - list[0] > REACH) next.k--;
  },
  fills: {
    random: (pick, n) => row(pick, n, () => pick(1, 6)),
    one: (pick, n) => row(pick, n, () => 1),
    after: (pick, n) => row(pick, n, () => pick(1, 6), true)
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, rounds }) => kind === 'search' ? count(rounds, 'round') : kind === 'walk' ? count(rounds, 'step') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, rounds }) => [`missingElement(${showList(list)}, ${k})`, s.done, rounds, s.found, s.found === 1 ? 'number' : 'numbers'],
  words: { low: 'less', high: 'less', mid: 'greater', missing: 'greater', gap: 'greater', i: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first count
    const bad = steps.findIndex(s => s.bad), counted = steps.findIndex(s => s.lines[0] === 'missing'), gap = steps.findIndex(s => s.done === 2);
    return bad >= 0 ? bad : counted >= 0 ? counted : gap >= 0 ? gap : Math.min(1, steps.length - 1);
  }
});
// n different numbers with a few gaps between them, and k so that the answer lies between them or, with after, behind the last one
function row(pick, n, start, after = false) {
  const list = [start()], room = Math.min(REACH - 1, n + 5) - n;
  let left = n > 1 ? room : 0;
  for (let i = 1; i < n; i++) { const gap = Math.min(left, pick(0, 1) * pick(1, 3)); left -= gap; list.push(list[i - 1] + 1 + gap); }
  const holes = list.at(-1) - list[0] - n + 1, most = Math.min(9, REACH + 1 - n);
  return { list, k: Math.max(1, Math.min(most, after || !holes ? holes + pick(1, 2) : pick(1, holes))) };
}
