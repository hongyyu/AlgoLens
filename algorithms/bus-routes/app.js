/* What is special about the input and the tabs of Bus Routes. The rest is in ../shared/inputs.js. */
const LONGEST = 7;
page({
  keep: 'bus-routes-visualizer',
  start: { kind: 'stops', list: [[1, 2, 7], [3, 6, 7], [2, 9, 4], [4, 6, 8]], source: 1, target: 6 },
  boxes: { list: lists({ least: 1, most: 6, all: 30, low: 1, high: 99, sorted: false }), source: number({ low: 1, high: 99 }), target: number({ low: 1, high: 99 }) },
  settle(next) {
    next.list = next.list.map(route => [...new Set(route)]);
    const empty = next.list.findIndex(route => !route.length), long = next.list.findIndex(route => route.length > LONGEST);
    if (empty >= 0) return { box: 'list', why: `Bus ${empty} has no stops. Every bus needs at least one.` };
    if (long >= 0) return { box: 'list', why: `Bus ${long} has ${next.list[long].length} stops. Up to ${LONGEST} fit in a row.` };
  },
  fills: {
    random(pick, n) {
      const stops = Array.from({ length: n * 2 + 2 }, (_, i) => i + 1), list = Array.from({ length: n }, () => mixed(pick, stops).slice(0, pick(2, 4)));
      return { list, source: list[0][0], target: mixed(pick, list.at(-1))[0] };
    },
    // every bus only shares a stop with the one before it
    chain(pick, n) {
      const names = mixed(pick, Array.from({ length: n * 3 + 1 }, (_, i) => i + 1)), list = Array.from({ length: n }, (_, i) => mixed(pick, names.slice(i * 3, i * 3 + 4))), order = mixed(pick, list);
      return { list: order, source: names[0], target: names[n * 3] };
    },
    // one half of the buses never meets the other
    apart(pick, n) { const list = Array.from({ length: n }, (_, i) => mixed(pick, [1, 2, 3, 4, 5].map(v => v + (i < n / 2 ? 0 : 5))).slice(0, 3)); return { list, source: list[0][0], target: n > 1 ? list.at(-1)[0] : 6 }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'stops' || kind === 'buses' ? answer < 0 ? 'No way' : count(answer, 'bus', 'buses') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { kind, list, source, target }) => [`numBusesToDestination(${showRows(list)}, ${source}, ${target})`, s.seen, kind === 'buses' ? list.length : new Set([source, ...list.flat()]).size, s.buses, s.buses === 1 ? 'bus' : 'buses'],
  words: { queue: 'less', seen: 'less', stop: 'greater', next: 'less', buses: 'greater', bus: 'greater', taken: 'less' },
  midway({ steps }) {                           // the mistake, or the first change to another bus
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.buses === 2);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
