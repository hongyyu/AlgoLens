/* What is special about the input and the tabs of Binary Tree Vertical Order Traversal. The rest is in ../shared/inputs.js. */
page({
  keep: 'binary-tree-vertical-order-traversal-visualizer',
  start: { kind: 'queue', list: [3, 9, 8, 4, 0, 1, 7, null, null, null, 2, 5] },
  boxes: { list: tree({ most: 13, deep: 4, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: anyTree(pick, n, 4) }),
    full: (pick, n) => ({ list: Array.from({ length: n }, () => pick(1, 30)) }),                                // every level is full but the last one
    // the left side reaches over to the right, and the right side to the left. A place has its children at twice its number, and one more
    crossed(pick, n) { const spots = [1, 2, 3, 5, 6, 11, 12, 10, 13, 4, 7, 8, 9].slice(0, n), list = [], queue = [1]; for (const k of queue) { const there = spots.includes(k); list.push(there ? pick(1, 99) : null); if (there) queue.push(2 * k, 2 * k + 1); } while (list.at(-1) === null) list.pop(); return { list }; }
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  run: trace,
  tab: ({ kind, right, columns }) => kind === 'queue' || kind === 'sort' ? count(columns, 'column') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`verticalOrder([${list.map(String).join(',')}])`, s.done, list.filter(v => v !== null).length, s.made, s.made === 1 ? 'column' : 'columns'],
  words: { queue: 'less', columns: 'less', found: 'less', node: 'greater', column: 'greater' },
  midway({ steps }) {                                 // the mistake, or some nodes into it
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.done === 5);
    return bad >= 0 ? bad : some >= 0 ? some : Math.min(2, steps.length - 1);
  }
});
