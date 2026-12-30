/* What is special about the input and the tabs of Convert Sorted Array to Binary Search Tree. The rest is in ../shared/inputs.js. */
const sortedNumbers = (pick, n) => mixed(pick, Array.from({ length: 30 }, (_, i) => i - 9)).slice(0, n).sort((a, b) => a - b);
page({
  keep: 'convert-sorted-array-to-binary-search-tree-visualizer',
  start: { kind: 'middle', list: [-10, -3, 0, 5, 9, 12, 20] },
  boxes: { list: numbers({ least: 1, most: 11, low: -99, high: 999, sorted: true }) },
  settle({ list }) { const twice = list.find((v, i) => i && list[i - 1] === v); if (twice !== undefined) return { box: 'list', why: `Every number can only come once, but ${twice} comes twice.` }; },
  fills: {
    random: (pick, n) => ({ list: sortedNumbers(pick, n) }),
    row: (pick, n) => ({ list: Array.from({ length: n }, (_, i) => i + 1) }),
    minus: (pick, n) => ({ list: sortedNumbers(pick, n).map(v => v - 21) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, deep }) => kind === 'middle' || kind === 'order' ? count(deep, 'level') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`sortedArrayToBST([${list.join(', ')}])`, s.placed, list.length, s.deep, s.deep === 1 ? 'level' : 'levels'],
  words: { node: 'greater', mid: 'greater', low: 'less', high: 'less', left: 'less', size: 'less' },
  midway({ steps }) {                                 // the mistake, or a tree that is half done
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(({ placed }) => placed * 2 > steps.at(-1).placed);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
