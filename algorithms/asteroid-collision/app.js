/* What is special about the input and the tabs of Asteroid Collision. The rest is in ../shared/inputs.js. */
const none = list => list.includes(0) ? { box: 'list', why: 'An asteroid needs a size, so 0 won\'t work.' } : undefined;
page({
  keep: 'asteroid-collision-visualizer',
  start: { kind: 'stack', list: [-2, 4, 7, -7, -3, 6, 1, -5] },
  boxes: { list: numbers({ least: 1, most: 14, low: -99, high: 99 }) },
  settle: ({ list }) => none(list),
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 9) * (pick(0, 1) || -1)) }),
    equal(pick, n) {                                  // two of the same size meet, with a smaller one in front that only the mistake destroys
      const size = pick(2, 9), rest = Array.from({ length: Math.max(0, n - 2) }, () => pick(1, 9));
      return { list: n < 2 ? [size] : [size, -size, ...rest] };
    },
    one: (pick, n) => ({ list: [...Array.from({ length: n - 1 }, () => pick(1, 20)), n > 1 ? -21 : 21] })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right, went }) => kind === 'stack' || kind === 'place' ? `${answer.length} left` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`asteroids = ${showList(list)}`, s.done, list.length, s.went, s.went === 1 ? 'asteroid' : 'asteroids'],
  words: { a: 'greater', stack: 'less', n: 'less' },
  midway({ steps }) {                                 // the mistake, or two that meet
    const bad = steps.findIndex(s => s.bad), met = steps.findIndex(s => s.lines.includes('meet'));
    return bad >= 0 ? bad : met >= 0 ? met : 1;
  }
});
