/* What is special about the input and the tabs of First Bad Version. The rest is in ../shared/inputs.js. */
page({
  keep: 'first-bad-version-visualizer',
  start: { kind: 'half', n: 12, bad: 9 },
  boxes: { n: number({ low: 1, high: 14 }), bad: number({ low: 1, high: 14 }) },
  settle(next, from) {                                // there is always a bad version
    if (next.bad > next.n && from === 'bad') return { box: 'bad', why: `bad can be at most ${next.n}, because there ${next.n === 1 ? 'is just one version' : `are ${next.n} versions`}.` };
    next.bad = Math.min(next.bad, next.n);
  },
  fills: {
    random: (pick, n) => ({ n, bad: pick(1, n) }),
    all: (pick, n) => ({ n, bad: 1 }),
    last: (pick, n) => ({ n, bad: n })
  },
  size: ({ n }) => n,
  run: trace,
  tab: ({ kind, right, stuck, rounds }) => kind === 'half' || kind === 'each' ? count(rounds, 'question') : stuck ? 'Never ends' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { n, rounds }) => [`firstBadVersion(${n})`, s.rounds, rounds, s.left, s.left === 1 ? 'version' : 'versions'],
  words: { low: 'less', high: 'less', mid: 'greater', version: 'greater' },
  midway({ steps }) {                                 // the mistake, or the second question
    const bad = steps.findIndex(s => s.bad), second = steps.findIndex(s => s.rounds === 2);
    return bad >= 0 ? bad : second >= 0 ? second : Math.min(1, steps.length - 1);
  }
});
