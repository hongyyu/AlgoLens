/* What is special about the input and the tabs of Intersection of Two Arrays II. The rest is in ../shared/inputs.js. */
const box = numbers({ least: 1, most: 10, low: -99, high: 999 });
// n numbers for both arrays together: how many the first one gets
const half = (pick, n) => Math.min(10, n - 1, Math.max(1, n - 10, (n >> 1) + pick(-1, 1)));
const draw = (pick, n, low, high) => Array.from({ length: n }, () => pick(low, high));
page({
  keep: 'intersection-of-two-arrays-ii-visualizer',
  start: { kind: 'map', list: [4, 9, 5, 4, 2], other: [9, 4, 9, 8, 4, 2] },
  boxes: { list: box, other: box },
  fills: {
    random(pick, n) { const a = half(pick, n); return { list: draw(pick, a, 1, 12), other: draw(pick, n - a, 1, 12) }; },
    again(pick, n) { const a = half(pick, n); return { list: draw(pick, a, 1, 3), other: draw(pick, n - a, 1, 3) }; },         // three numbers, so most of them come again and again
    apart(pick, n) { const a = half(pick, n); return { list: draw(pick, a, 1, 12).map(x => x * 2), other: draw(pick, n - a, 1, 12).map(x => x * 2 - 1) }; }      // one has the even numbers, and the other one the odd ones
  },
  size: ({ list, other }) => list.length + other.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'map' || kind === 'sorted' ? `[${answer.join(', ')}]` : right ? 'Right by luck' : `[${answer.join(', ')}], wrong`,
  readout: (s, { list, other }) => [`nums1 = ${showList(list)}, nums2 = ${showList(other)}`, s.seen, list.length + other.length, s.found, s.found === 1 ? 'number' : 'numbers'],
  words: { num: 'greater', left: 'less', there: 'less', count: 'less', i: 'greater', j: 'greater' },
  midway({ steps }) {                                 // the mistake, or a number that has just been found
    const bad = steps.findIndex(s => s.bad), found = steps.findIndex(s => s.found === 2);
    return bad >= 0 ? bad : found >= 0 ? found : Math.min(3, steps.length - 1);
  }
});
