/* What is special about the input and the tabs of Merge Sorted Array. The rest is in ../shared/inputs.js. */
const MOST = 14, some = (pick, n, low, high) => Array.from({ length: n }, () => pick(low, high)).sort((a, b) => a - b);
const pair = (first, other) => ({ list: [...first, ...other.map(() => 0)], other });
page({
  keep: 'merge-sorted-array-visualizer',
  start: { kind: 'back', ...pair([2, 5, 7, 9], [1, 3, 8]) },
  boxes: { list: numbers({ least: 0, most: MOST, low: -99, high: 999 }), other: numbers({ least: 0, most: MOST, low: -99, high: 999, sorted: true }) },
  /* nums1 has a 0 at its end for every number of nums2. They can be typed or left out: what stands behind a larger number cannot be one of its own,
     and otherwise as many of them are free as nums2 needs. If only nums2 is typed anew, nums1 keeps its numbers */
  settle(next, from) {
    const { list, other } = next, n = other.length, same = from === 'other' && showList(list) === showList(state.list);
    let m = list.length;
    while (m && list[m - 1] === 0) m--;
    if (same) m = state.list.length - state.other.length; else if (!m || list[m - 1] < 0) m = Math.max(m, list.length - n);
    const own = list.slice(0, m).sort((a, b) => a - b);
    if (m + n > MOST) return { box: from === 'other' ? 'other' : 'list', why: `They can have up to ${MOST} numbers together. These have ${m + n}.` };
    if (!(m + n)) return { box: from === 'other' ? 'other' : 'list', why: 'Type at least one number.' };
    const { list: fixed } = pair(own, other);
    if (showList(fixed) !== showList(list)) next.list = fixed;
  },
  fills: {
    random(pick, n) { const m = pick(Math.ceil(n / 3), Math.ceil(n * 2 / 3)); return pair(some(pick, m, 1, 20), some(pick, n - m, 1, 20)); },
    small(pick, n) { const m = Math.floor(n / 2), first = some(pick, m, 5, 20); return pair(first, [...m ? [pick(1, 4)] : [], ...some(pick, n - m - (m ? 1 : 0), 4, 20)]); },             // the smallest number is in nums2
    after(pick, n) { const m = Math.ceil(n / 2); return pair(some(pick, m, 1, 10), some(pick, n - m, 11, 20)); }                                                                           // all of nums2 comes after nums1
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, m }) => kind === 'back' ? 'No extra room' : kind === 'copy' ? `Room for ${m} more` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, other, m, n }) => [`nums1 = ${showList(list)}, m = ${m}, nums2 = ${showList(other)}, n = ${n}`, s.done, m + n, s.extra, s.extra === 1 ? 'number' : 'numbers'],
  words: { nums1: 'less', nums2: 'greater', first: 'less' },
  midway({ steps }) {                                 // the mistake, or the first number that comes from nums1 after one of nums2
    const bad = steps.findIndex(s => s.bad), two = steps.findIndex(s => s.lines[0] === 'two'), one = steps.findIndex((s, i) => i > two && s.lines[0] === 'one');
    return bad >= 0 ? bad : two >= 0 && one >= 0 ? one : Math.min(2, steps.length - 1);
  }
});
