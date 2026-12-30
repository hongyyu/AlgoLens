/* What is special about the input and the tabs of Clone Binary Tree With Random Pointer. The rest is in ../shared/inputs.js. */
// a tree with random pointers: to(places, place) says where the one of a node leads to
const withPointers = (list, to) => { const places = list.flatMap((v, i) => v === null ? [] : i); return list.map((v, i) => v === null ? null : [v, to(places, i)]); };
page({
  keep: 'clone-binary-tree-with-random-pointer-visualizer',
  start: { kind: 'once', list: [[3, 4], [5, 2], [4, 0], [5, 0], [6, 1]] },
  boxes: { list: pointerTree({ most: 9, deep: 4, low: -99, high: 999 }) },
  fills: {
    random: (pick, n) => ({ list: withPointers(onceTree(pick, n, 4), (places, i) => { const to = places[pick(0, places.length - 1)]; return to === i || !pick(0, 4) ? null : to; }) }),
    root: (pick, n) => ({ list: withPointers(onceTree(pick, n, 4), (_, i) => i ? 0 : null) }),
    // only the numbers 1 to 3
    equal: (pick, n) => ({ list: withPointers(anyTree(pick, n, 4, false, () => pick(1, 3)), (places, i) => { const to = places[pick(0, places.length - 1)]; return to === i ? null : to; }) })
  },
  size: ({ list }) => list.filter(one => one !== null).length,
  run: trace,
  tab: ({ kind, right, pointers }) => kind === 'once' || kind === 'twice' ? count(pointers, 'pointer') : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list }) => [`copyRandomBinaryTree(${JSON.stringify(list)})`, s.copied, list.filter(one => one !== null).length, s.set, s.set === 1 ? 'pointer' : 'pointers'],
  words: { root: 'greater', node: 'greater', copy: 'less', copies: 'less' },
  midway({ steps }) {                                 // the mistake, or the second random pointer of the copy
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.set === 2);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
