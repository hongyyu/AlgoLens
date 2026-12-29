/* What is special about the input and the tabs of Minimum Height Trees. The rest is in ../shared/inputs.js. */
page({
  keep: 'minimum-height-trees-visualizer',
  start: { kind: 'leaves', n: 8, links: [[3, 0], [3, 1], [3, 2], [3, 4], [4, 5], [5, 6], [6, 7]] },
  boxes: { n: number({ low: 1, high: 12 }), links: pairs({ least: 0, most: 14, each: [{ low: 0, high: 11, like: 0 }, { low: 0, high: 11, like: 1 }], one: 'link' }) },
  settle(next, from) {
    const { n } = next, box = from === 'n' ? 'n' : 'links', { links, why } = fitLinks(next.links, n);
    if (why) return { box, why };
    if (links.length !== n - 1) return { box, why: `A tree with ${count(n, 'node')} has ${count(n - 1, 'link')}. This has ${links.length}.` };
    const lost = farFrom(0, besideOf(n, links)).indexOf(-1);
    if (lost >= 0) return { box, why: `This is no tree, because no path leads from node 0 to node ${lost}.` };
    next.links = links;
  },
  fills: {
    random: (pick, n) => ({ n, links: anyLinks(pick, n, 0, { joined: true }) }),
    line(pick, n) { const order = mixed(pick, Array.from({ length: n }, (_, i) => i)); return { n, links: order.slice(1).map((v, i) => [order[i], v]) }; },
    // many leaves on one node, and a long arm that leads away from it
    broom(pick, n) { const order = mixed(pick, Array.from({ length: n }, (_, i) => i)), many = Math.floor(n / 2); return { n, links: order.slice(1).map((v, i) => [order[i < many ? 0 : i], v]) }; }
  },
  size: ({ n }) => n,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'leaves' || kind === 'path' ? `${answer.length === 1 ? 'Root' : 'Roots'} ${answer.join(' ')}` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { n, links }) => [`findMinHeightTrees(${n}, ${showRows(links)})`, s.seen, n, s.left, s.left === 1 ? 'node' : 'nodes'],
  words: { leaves: 'less', queue: 'less', links: 'less', left: 'less', leaf: 'greater', node: 'greater', next: 'less', path: 'less', most: 'greater', roots: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first leaves that go
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.seen >= 3);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
