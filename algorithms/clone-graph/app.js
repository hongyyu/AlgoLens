/* What is special about the input and the tabs of Clone Graph. The rest is in ../shared/inputs.js. */
const listOf = (n, links) => besideOf(n, links).map(row => row.map(i => i + 1).sort((a, b) => a - b));
page({
  keep: 'clone-graph-visualizer',
  start: { kind: 'queue', list: [[2, 4], [1, 3], [2, 4], [1, 3]] },
  boxes: { list: lists({ least: 1, most: 8, all: 40, low: 1, high: 8, sorted: false }) },
  // a link goes both ways, so what one node has as a neighbour has that node as one too. And all nodes have to hang together
  settle(next) {
    const list = next.list.map((row, i) => [...new Set(row)].filter(v => v !== i + 1)), high = Math.max(0, ...list.flat());
    if (high > list.length) return { box: 'list', why: `There is no node ${high}. This list has the neighbors of ${count(list.length, 'node')}.` };
    list.forEach((row, i) => row.forEach(v => { if (!list[v - 1].includes(i + 1)) list[v - 1].push(i + 1); }));
    const seen = [1];
    for (const v of seen) for (const other of list[v - 1]) if (!seen.includes(other)) seen.push(other);
    const lost = list.findIndex((_, i) => !seen.includes(i + 1));
    if (lost >= 0) return { box: 'list', why: `No path leads from node 1 to node ${lost + 1}. All nodes have to be linked together.` };
    next.list = list;
  },
  fills: {
    random: (pick, n) => ({ list: listOf(n, anyLinks(pick, n, n + pick(0, 2), { joined: true })) }),
    ring: (pick, n) => ({ list: listOf(n, n > 2 ? Array.from({ length: n }, (_, i) => [i, (i + 1) % n]) : n === 2 ? [[0, 1]] : []) }),
    star: (pick, n) => ({ list: listOf(n, Array.from({ length: n - 1 }, (_, i) => [0, i + 1])) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, made }) => kind === 'queue' || kind === 'deep' ? count(made, 'new node') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`cloneGraph(${showList(list.map(showList))})`, s.made, list.length, s.links, s.links === 1 ? 'link' : 'links'],
  words: { copies: 'less', queue: 'less', old: 'greater', next: 'less', copy: 'greater' },
  midway({ steps }) {                                 // the mistake, or the middle of the copying
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.links >= 4);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
