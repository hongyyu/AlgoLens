/* What is special about the input and the tabs of K Closest Points to Origin. The rest is in ../shared/inputs.js. */
// some of these, in any order
const draw = (pick, all, n = all.length) => { const left = [...all]; return Array.from({ length: n }, () => left.splice(pick(0, left.length - 1), 1)[0]); };
const PLANE = Array.from({ length: 49 }, (_, i) => [i % 7 - 3, Math.floor(i / 7) - 3]);
page({
  keep: 'k-closest-points-visualizer',
  start: { kind: 'heap', list: [[1, 3], [2, 2], [3, 0], [0, -2], [-3, -3], [-1, -3], [-1, 0], [3, -2]], k: 3 },
  boxes: { list: pairs({ least: 1, most: 12, each: [{ low: -5, high: 5, like: 1 }, { low: -5, high: 5, like: 3 }], one: 'point' }), k: number({ low: 1, high: 6 }) },
  settle(next, from) {                                // no more points than there are, and no two in one place
    const n = next.list.length, twice = next.list.find(([x, y], i) => next.list.slice(0, i).some(([a, b]) => a === x && b === y));
    if (twice) return { box: 'list', why: `${named(twice)} is there twice. Use every point once.` };
    if (next.k > n && from === 'k') return { box: 'k', why: `k can be at most ${n}, because there ${n === 1 ? 'is just one point' : `are ${n} points`}.` };
    next.k = Math.min(next.k, n);
  },
  fills: {
    random: (pick, n) => ({ list: draw(pick, PLANE, n) }),
    fools(pick, n, { k }) {                           // a point on an axis that seems closer along the grid than one on a diagonal, which is the last one to get in
      const close = Math.min(k, n - 1), side = () => pick(0, 1) * 2 - 1, turn = pick(0, 1), straight = turn ? [3 * side(), 0] : [0, 3 * side()], slant = [2 * side(), 2 * side()];
      const inner = draw(pick, PLANE).filter(p => far(p) < 8), outer = draw(pick, PLANE).filter(p => far(p) > 9);
      return { list: n < 2 ? draw(pick, PLANE, n) : draw(pick, [straight, slant, ...inner.slice(0, close - 1), ...outer.slice(0, n - 1 - close)]) };
    },
    last: (pick, n) => ({ list: draw(pick, PLANE, n).sort((a, b) => far(b) - far(a)) })
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, right, most, list }) => kind === 'heap' ? `${most} at most in the heap` : kind === 'sort' ? `All ${list.length} are sorted` : right ? 'Right by luck' : 'Wrong',
  readout: (s, { list, k, kind }) => [`points = ${showRows(list)}, k = ${k}`, s.seen, list.length, s.size, kind === 'sort' ? 'sorted' : 'in the heap'],
  words: { point: 'greater', points: 'less', heap: 'less', dist: 'greater' },
  midway({ steps }) {                                 // the mistake, or the first time that a point leaves
    const bad = steps.findIndex(s => s.bad), leaves = steps.findIndex(s => s.lines[0] === 'poll');
    return bad >= 0 ? bad : leaves >= 0 ? leaves : Math.min(2, steps.length - 1);
  }
});
