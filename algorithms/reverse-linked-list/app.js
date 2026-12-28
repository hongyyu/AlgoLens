/* What is special about the input and the tabs of Reverse Linked List. The rest is in ../shared/inputs.js. */
page({
  keep: 'reverse-linked-list-visualizer',
  start: { kind: 'loop', list: [1, 2, 3, 4, 5] },
  boxes: { list: numbers({ least: 1, most: 12, low: -999, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),
    sorted: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)).sort((a, b) => a - b) }),
    same: (pick, n) => { const v = pick(1, 9); return { list: Array.from({ length: n }, () => v) }; }
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right, list, deep }) => kind === 'loop' ? '1 call' : kind === 'calls' ? `${count(deep, 'call')} deep`
    : right ? 'Right by luck' : answer.back >= 0 ? 'Never ends, wrong' : `${answer.list.length} of ${count(list.length, 'node')}, wrong`,
  readout: (s, { list }) => [s.vars.root ? `reverseList(${s.vars.root})` : `reverseList(${showList(list)})`, s.turned, list.length, s.open, s.open === 1 ? 'call' : 'calls'],
  words: { prev: 'less', newHead: 'less', cur: 'greater', head: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or a list that is half turned round
    const bad = steps.findIndex(s => s.bad), turns = steps.flatMap((s, i) => s.lines[0] === 'turn' ? i : []);
    return bad >= 0 ? bad : turns[Math.floor(turns.length / 2)] ?? (kind === 'calls' ? 1 : 0);
  }
});
