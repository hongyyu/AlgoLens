/* What is special about the input and the tabs of Course Schedule II. The rest is in ../shared/inputs.js. */
page({
  keep: 'course-schedule-ii-visualizer',
  start: { kind: 'queue', n: 6, links: [[1, 0], [3, 0], [2, 1], [3, 2], [4, 3], [5, 2]] },
  boxes: { n: number({ low: 1, high: 8 }), links: pairs({ least: 0, most: 14, each: [{ low: 0, high: 7, like: 1 }, { low: 0, high: 7, like: 0 }], one: 'pair' }) },
  settle(next, from) {
    const { links, why } = fitLinks(next.links, next.n, true);
    if (why) return { box: from === 'n' ? 'n' : 'links', why: why.replaceAll('node', 'course') };
    next.links = links;
  },
  fills: {
    random(pick, n) { const order = mixed(pick, Array.from({ length: n }, (_, i) => i)); return { n, links: anyLinks(pick, n, n + pick(-1, 1), { order }).map(([a, b]) => [b, a]) }; },
    circle(pick, n) { const order = mixed(pick, Array.from({ length: n }, (_, i) => i)), links = anyLinks(pick, n, n - 1, { order }), ring = order.slice(0, Math.min(3, n)); return { n, links: fitLinks([...ring.map((v, i) => [ring[(i + 1) % ring.length], v]), ...links.map(([a, b]) => [b, a])], n, true).links }; },
    line(pick, n) { const order = mixed(pick, Array.from({ length: n }, (_, i) => i)); return { n, links: order.slice(1).map((v, i) => [v, order[i]]) }; }
  },
  size: ({ n }) => n,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'deep' ? answer.length ? answer.join(' ') : 'No order' : right ? 'Right by luck' : 'Wrong',
  readout: (s, { n, links }) => [`findOrder(${n}, ${showRows(links)})`, s.seen, n, s.filled, s.filled === 1 ? 'course' : 'courses'],
  words: { queue: 'less', needs: 'less', state: 'less', seen: 'less', order: 'less', course: 'greater', taken: 'greater', place: 'greater', next: 'less' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.seen >= 3);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
