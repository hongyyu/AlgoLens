/* What is special about the input and the tabs of High Five. The rest is in ../shared/inputs.js. */
const draw = (pick, all) => { const left = [...all]; return Array.from({ length: all.length }, () => left.splice(pick(0, left.length - 1), 1)[0]); };        // in any order
// n scores of these students in turn, so that everybody has at least five
const some = (pick, n, ids, score) => ({ list: draw(pick, Array.from({ length: n }, (_, i) => [ids[i % ids.length], score()])) });
const many = n => Math.floor(n / 5), different = (pick, n, low, high) => { const ids = new Set; while (ids.size < n) ids.add(pick(low, high)); return [...ids]; };
page({
  keep: 'high-five-visualizer',
  start: { kind: 'heap', list: [[7, 91], [7, 92], [21, 93], [21, 97], [7, 60], [21, 77], [7, 65], [7, 87], [7, 100], [21, 100], [21, 76]] },
  boxes: { list: pairs({ least: 5, most: 15, each: [{ low: 1, high: 999, like: 1 }, { low: 0, high: 100, like: 91 }], one: 'item' }) },
  settle({ list }) {                                  // LeetCode promises that everybody has five scores
    const ids = list.map(([id]) => id), few = ids.find(id => ids.filter(other => other === id).length < 5);
    if (few !== undefined) return { box: 'list', why: `Student ${few} has just ${count(ids.filter(id => id === few).length, 'score')}. Everybody needs at least 5.` };
  },
  fills: {
    random: (pick, n) => some(pick, n, different(pick, many(n), 1, 9), () => pick(50, 100)),
    turned: (pick, n) => some(pick, n, [pick(8, 15), pick(16, 23), pick(32, 39)].slice(0, many(n)), () => pick(50, 100)),          // ids that a HashMap does not give in order
    rest: (pick, n) => some(pick, n, different(pick, many(n), 1, 9), () => pick(10, 19) * 5 + 4)                                   // something is left over in every division
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, list }) => kind === 'heap' ? 'Never more than 6 each' : kind === 'sort' ? `All ${list.length} are sorted` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, kind }) => [`items = ${showRows(list)}`, s.seen, list.length, s.done || s.kept, s.done ? 'in the result' : kind === 'sort' ? 'sorted' : 'in the heaps'],
  words: { item: 'greater', best: 'less', heap: 'less', score: 'less', id: 'less' },
  midway({ steps, kind }) {                           // the mistake, or the first time that a score leaves, or the first average
    const bad = steps.findIndex(s => s.bad), leaves = steps.findIndex(s => s.lines[0] === 'poll'), first = steps.findIndex(s => s.lines[0] === 'put');
    return bad >= 0 ? bad : leaves >= 0 && kind !== 'sort' ? leaves : first;
  }
});
