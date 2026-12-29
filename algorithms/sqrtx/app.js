/* What is special about the input and the tabs of Sqrt(x). The rest is in ../shared/inputs.js. */
const LARGEST = 2147483647;
// a number whose square, less so much, has n digits
const base = (pick, n, less) => { const from = n > 1 ? 10 ** (n - 1) + less : less, to = Math.min(10 ** n - 1, LARGEST) + less; return pick(Math.ceil(Math.sqrt(from)), Math.floor(Math.sqrt(to))); };
page({
  keep: 'sqrt-visualizer',
  start: { kind: 'half', x: 100000 },
  boxes: { x: number({ low: 0, high: LARGEST }) },
  fills: {
    random: (pick, n) => ({ x: pick(n > 1 ? 10 ** (n - 1) : 0, Math.min(10 ** n - 1, LARGEST)) }),
    square: (pick, n) => ({ x: base(pick, n, 0) ** 2 }),
    below: (pick, n) => ({ x: base(pick, n, 1) ** 2 - 1 })
  },
  size: ({ x }) => String(x).length,
  run: trace,
  tab: ({ kind, right, stuck, rounds }) => kind === 'half' || kind === 'newton' ? count(rounds, 'round') : stuck ? 'Never ends' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { x, rounds }) => [`mySqrt(${x})`, s.rounds, rounds, s.best],
  words: { low: 'less', high: 'less', mid: 'greater', root: 'greater' },
  midway({ steps, x }) {                              // the mistake, or the first square that is close
    const bad = steps.findIndex(s => s.bad), close = steps.findIndex(s => s.rounds && s.depth === 1 && s.at[1].text < x * 1.6);
    return bad >= 0 ? bad : close >= 0 ? close : Math.min(2, steps.length - 1);
  }
});
