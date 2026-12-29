/* What is special about the input and the tabs of Find in Mountain Array. The rest is in ../shared/inputs.js. */
// up and down through different numbers. shared numbers are on both sides, lone ones on the side they are for, and the largest is the peak
function pile(pick, n, both, target) {
  const shared = Math.min(both, Math.floor((n - 1) / 2)), all = Array.from({ length: n - shared }, (_, i) => i * 2 + pick(1, 2)), top = all.pop(), mix = [...all], take = k => Array.from({ length: k }, () => mix.splice(pick(0, mix.length - 1), 1)[0]);
  const twice = take(shared), more = mix.length, first = shared ? pick(0, more) : pick(1, more - 1), left = [...twice, ...take(first)], right = [...twice, ...mix];
  return { list: [...left.sort((a, b) => a - b), top, ...right.sort((a, b) => b - a)], ...target({ left, right, twice, top }) };
}
const any = (pick, list) => list[pick(0, list.length - 1)];
page({
  keep: 'mountain-array-visualizer',
  start: { kind: 'three', list: [3, 6, 8, 9, 8, 7, 6, 5, 4, 3, 1], target: 8 },
  boxes: { list: numbers({ least: 3, most: 14, low: -99, high: 999 }), target: number({ low: -99, high: 999 }) },
  settle({ list }) {                                  // LeetCode promises a mountain
    const peak = list.findIndex((v, i) => i === list.length - 1 || v >= list[i + 1]);
    if (peak === 0 || peak === list.length - 1 || list.some((v, i) => i > peak && v >= list[i - 1])) return { box: 'list', why: 'This is no mountain. The numbers have to go up to a peak and then down, like [1,3,5,2].' };
  },
  fills: {
    random: (pick, n) => pile(pick, n, 1, ({ left, right, top }) => ({ target: any(pick, [...left, ...right, top]) })),
    both: (pick, n) => pile(pick, n, 1 + pick(0, 1), ({ twice }) => ({ target: any(pick, twice) })),
    right: (pick, n) => pile(pick, n, 0, ({ right }) => ({ target: any(pick, right) }))
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, reads }) => kind === 'three' || kind === 'seen' ? count(reads, 'call') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, target, rounds }) => [`findInMountainArray(${target}, ${showList(list)})`, s.rounds, rounds, s.calls, s.calls === 1 ? 'call' : 'calls'],
  words: { low: 'less', high: 'less', mid: 'greater', target: 'greater', v: 'greater', peak: 'less', place: 'less' },
  midway({ steps }) {                                 // the mistake, or the second round
    const bad = steps.findIndex(s => s.bad), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
