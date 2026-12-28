/* What is special about the input and the tabs of Find Median from Data Stream. The rest is in ../shared/inputs.js. */
const value = number({ low: -99, high: 999 });
// n calls that ask for the median after every other number, or oftener, with these numbers
const asked = (n, next, often = 2) => { const list = []; let since = 0; while (list.length < n) { if (since === often || since && list.length === n - 1) { list.push(['findMedian']); since = 0; } else { list.push(['addNum', next()]); since++; } } return { list }; };
page({
  keep: 'median-from-data-stream-visualizer',
  start: { kind: 'heaps', list: [['addNum', 5], ['addNum', 8], ['findMedian'], ['addNum', 2], ['findMedian'], ['addNum', 4], ['findMedian'], ['addNum', 9], ['findMedian']] },
  boxes: { list: calls({ least: 1, most: 14, names: { addNum: { ...value, like: 5 }, findMedian: null } }) },
  settle({ list }) {                                  // LeetCode promises that there is a number before the first question
    if (list[0][0] === 'findMedian') return { box: 'list', why: 'findMedian comes when there is no number. Add one before it.' };
  },
  fills: {
    random: (pick, n) => asked(n, () => pick(1, 30), pick(1, 2)),
    down(pick, n) { let last = pick(80, 99); return asked(n, () => last -= pick(1, 6), 3); },                      // from large to small, so every number belongs to the smaller half at first
    half(pick, n) { let odd = false; return asked(n, () => { odd = !odd; return pick(1, 15) * 2 - (odd ? 1 : 0); }); }        // odd and even numbers by turns, with a question after every two of them
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, work }) => kind === 'heaps' ? count(work, 'comparison') : kind === 'sorted' ? `${count(work, 'look')} or moves` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, kind }) => [s.call || 'MedianFinder()', s.done, list.length, s.work, kind === 'sorted' ? 'looks or moves' : s.work === 1 ? 'comparison' : 'comparisons'],
  words: { num: 'greater', small: 'less', large: 'greater', nums: 'less' },
  midway({ steps }) {                                 // the mistake, or the median of four numbers
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done > 5 && s.lines.includes('find')), first = steps.findIndex(s => s.lines.includes('find'));
    return bad >= 0 ? bad : some >= 0 ? some : first >= 0 ? first : Math.min(2, steps.length - 1);
  }
});
