/* What is special about the input and the tabs of Median of Two Sorted Arrays. The rest is in ../shared/inputs.js. */
const ordered = list => list.sort((a, b) => a - b), box = { least: 0, most: 10, low: -999, high: 999, sorted: true };
page({
  keep: 'median-visualizer',
  start: { kind: 'cut', list: [3, 8, 9, 11], other: [1, 2, 5, 7, 10] },
  boxes: { list: numbers(box), other: numbers(box) },
  settle: ({ list, other }, from) => list.length + other.length ? undefined : { box: from, why: 'Type at least one number in one of the arrays.' },
  fills: {
    random: (pick, n) => { const cut = pick(Math.max(0, n - 10), Math.min(10, n)); return deal(pick, n, () => cut); },
    apart: (pick, n) => { const cut = Math.floor(n / 2), all = deal(pick, n, () => cut), nums = ordered([...all.list, ...all.other]); return { list: nums.slice(0, cut), other: nums.slice(cut) }; },
    uneven: (pick, n) => deal(pick, n, () => Math.max(n - 10, Math.floor(n / 5)))
  },
  size: ({ list, other }) => list.length + other.length,
  run: trace,
  tab: ({ kind, looks }) => count(looks, kind === 'cut' ? 'cut tried' : 'number taken', kind === 'cut' ? 'cuts tried' : 'numbers taken'),
  readout: (s, { list, other, looks }) => [`findMedianSortedArrays(${showList(list)}, ${showList(other)})`, s.looks, looks, s.half, `of ${list.length + other.length}`],
  words: { cut: { left1: 'less', left2: 'less', left: 'less', right1: 'greater', right2: 'greater' }, merge: { i: 'less', j: 'greater' } },
  midway: ({ kind, steps }) => Math.max(0, kind === 'cut' ? steps.findIndex(s => s.lines[0] === 'many' || s.lines[0] === 'few') : Math.floor(steps.length * .6))
});
function deal(pick, n, cut) {
  const nums = Array.from({ length: n }, () => pick(1, 40)), at = cut();
  return { list: ordered(nums.slice(0, at)), other: ordered(nums.slice(at)) };
}
