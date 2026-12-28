/* What is special about the input and the tabs of LRU Cache. The rest is in ../shared/inputs.js. */
const key = { ...number({ low: 0, high: 99 }), what: 'a key', like: 1 }, value = { ...number({ low: 0, high: 999 }), what: 'a value', like: 10 };
// n calls about a few keys, with a value that tells which key it is for
function some(pick, n, cap, first = []) {
  const list = first.slice(0, n);
  while (list.length < n) { const k = pick(1, cap + 2); list.push(pick(0, 9) < 5 || !list.length ? ['put', k, k * 10 + pick(0, 9)] : ['get', k]); }
  return { cap, list };
}
const puts = n => Array.from({ length: n }, (_, i) => ['put', i + 1, (i + 1) * 10]);
page({
  keep: 'lru-cache-visualizer',
  start: { kind: 'list', cap: 3, list: [['put', 1, 10], ['put', 2, 20], ['put', 3, 30], ['get', 1], ['put', 4, 40], ['get', 2], ['put', 3, 33], ['put', 5, 50], ['get', 1], ['get', 4]] },
  boxes: { cap: number({ low: 1, high: 6 }), list: calls({ least: 1, most: 14, into: 'cap', names: { put: [key, value], get: key } }) },
  fills: {
    random: (pick, n) => some(pick, n, pick(2, 4)),
    read(pick, n) { const cap = pick(2, 3); return some(pick, n, cap, [...puts(cap), ['get', 1], ['put', cap + 1, (cap + 1) * 10], ['get', 1]]); },           // the oldest key is read, so another one has to go
    gone(pick, n) { const cap = pick(2, 3); return some(pick, n, cap, [...puts(cap + 1), ['get', 1]]); }                                                       // the oldest key goes, and then somebody asks for it
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right }) => kind === 'list' ? 'Moves the nodes itself' : kind === 'linked' ? 'Java does the work' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { cap, list }) => [s.call || `LRUCache(${cap})`, s.done, list.length, `${s.size}`, `of ${cap}`],
  words: { key: 'greater', value: 'greater', map: 'less', head: 'less', tail: 'less', node: 'greater' },
  midway({ steps }) {                                 // the mistake, or a key that moves because it was read
    const bad = steps.findIndex(s => s.bad), moves = steps.findIndex(s => /goes to the (front|end)\. get|now it goes to the end/.test(s.say));
    return bad >= 0 ? bad : moves >= 0 ? moves : Math.min(2, steps.length - 1);
  }
});
