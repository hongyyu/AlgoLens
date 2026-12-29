/* What is special about the input and the tabs of Number of Connected Components in an Undirected Graph. The rest is in ../shared/inputs.js. */
page({
  keep: 'number-of-connected-components-in-an-undirected-graph-visualizer',
  start: { kind: 'queue', n: 7, links: [[0, 1], [1, 2], [2, 0], [4, 3], [4, 5]] },
  boxes: { n: number({ low: 1, high: 10 }), links: pairs({ least: 0, most: 14, each: [{ low: 0, high: 9, like: 0 }, { low: 0, high: 9, like: 1 }], one: 'link' }) },
  settle(next, from) {
    const { links, why } = fitLinks(next.links, next.n);
    if (why) return { box: from === 'n' ? 'n' : 'links', why };
    next.links = links;
  },
  fills: {
    random: (pick, n) => ({ n, links: anyLinks(pick, n, pick(Math.max(0, n - 3), n)) }),
    single: (pick, n) => ({ n, links: anyLinks(pick, n, n + 1, { joined: true }) }),                          // all in one component, with a ring in it
    twos: (pick, n) => ({ n, links: Array.from({ length: Math.floor(n / 2) }, (_, i) => pick(0, 1) ? [2 * i, 2 * i + 1] : [2 * i + 1, 2 * i]) })
  },
  size: ({ n }) => n,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'union' ? count(answer, 'component') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { kind, n, links }) => [`countComponents(${n}, ${showRows(links)})`, s.seen, kind === 'union' || kind === 'minus' ? links.length : n, s.found, s.found === 1 ? 'component' : 'components'],
  words: { count: 'less', queue: 'less', parent: 'less', start: 'greater', node: 'greater', next: 'less', a: 'less', b: 'less' },
  midway({ kind, steps }) {                           // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.seen >= (kind === 'union' ? 3 : 4));
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
