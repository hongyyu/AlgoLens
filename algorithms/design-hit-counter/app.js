/* What is special about the input and the tabs of Design Hit Counter. The rest is in ../shared/inputs.js. */
const time = number({ low: 1, high: 9999 }), rise = (pick, n, gap) => { let t = pick(1, 100); return Array.from({ length: n }, () => t += gap(pick)); };
page({
  keep: 'hit-counter-visualizer',
  start: { kind: 'queue', list: [['hit', 1], ['hit', 2], ['hit', 3], ['getHits', 4], ['hit', 300], ['getHits', 300], ['getHits', 301]] },
  boxes: { list: calls({ least: 1, most: 14, names: { hit: time, getHits: time } }) },
  settle({ list }) {                                  // LeetCode promises that time never goes back
    const back = list.findIndex(([, t], i) => i && t < list[i - 1][1]);
    if (back > 0) return { box: 'list', why: `Time cannot go back: ${callText(list[back])} comes after ${callText(list[back - 1])}.` };
  },
  fills: {
    random: (pick, n) => ({ list: rise(pick, n, pick => pick(0, 140)).map(t => [pick(0, 9) < 6 ? 'hit' : 'getHits', t]) }),
    burst: (pick, n) => { const t = pick(1, 300); return { list: Array.from({ length: n }, (_, i) => i < n - 1 ? ['hit', t + (i >> 1)] : ['getHits', t + (i >> 1) + 1]) }; },
    edge: (pick, n) => { const t = pick(1, 200), k = Math.ceil(n / 2); return { list: Array.from({ length: n }, (_, i) => i < k ? ['hit', t + i] : ['getHits', t + i - k + 300]) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, most, right }) => kind === 'late' ? right ? 'Right by luck' : 'Wrong' : kind === 'buckets' ? 'Always 300 buckets' : `Up to ${count(most, 'hit')} kept`,
  readout: (s, { list, kind }) => [s.call || 'HitCounter', s.done, list.length, s.kept, kind === 'buckets' ? 'buckets' : s.kept === 1 ? 'hit' : 'hits'],
  words: { timestamp: 'greater', hits: 'less' },
  midway({ kind, steps }) {                           // the mistake, or a hit that is too old
    const bad = steps.findIndex(s => s.bad), old = steps.findIndex(s => / too old/.test(s.say)), gets = steps.flatMap((s, i) => s.lines.includes('get') ? i : []);
    return bad >= 0 ? bad : old >= 0 && kind === 'queue' ? old : gets.at(-1) ?? 1;
  }
});
