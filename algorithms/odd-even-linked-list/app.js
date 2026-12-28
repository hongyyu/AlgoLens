/* What is special about the input and the tabs of Odd Even Linked List. The rest is in ../shared/inputs.js. */
page({
  keep: 'odd-even-linked-list-visualizer',
  start: { kind: 'chains', list: [2, 1, 3, 5, 6, 4, 7] },
  boxes: { list: numbers({ least: 1, most: 12, low: -999, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),
    order: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i + 1) }),
    swapped: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => pick(1, 14) * 2 + i % 2) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, written, answer, right }) => ['chains', 'collect'].includes(kind) ? count(written, 'link written', 'links written') : right ? 'Right by luck' : answer.back >= 0 ? 'Never ends, wrong' : 'Wrong order',
  readout: (s, { list, written }) => [`oddEvenList(${showList(list)})`, s.written, written, s.placed, `of ${list.length}`],
  words: { odd: 'less', even: 'greater' },
  midway({ kind, steps }) {                           // the mistake, or two chains that are half done
    const bad = steps.findIndex(s => s.bad), links = steps.flatMap((s, i) => /Link$/.test(s.lines[0]) ? i : []);
    return bad >= 0 ? bad : links[Math.max(0, Math.ceil(links.length * .6) - 1)] ?? 1;
  }
});
