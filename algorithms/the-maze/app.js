/* What is special about the input and the tabs of The Maze. The rest is in ../shared/inputs.js. */
const spot = { ...numbers({ least: 2, most: 2, low: 0, high: 6 }), show: place => place.join() };                       // a row and a column
// a maze with at least two free cells, and two of them
const anyMaze = (pick, n, wall) => {
  const rows = anyRows(n, n + 1, wall), places = rows.flatMap((row, r) => [...row].flatMap((mark, c) => mark === '0' ? [[r, c]] : []));
  if (places.length < 2) return { rows: anyRows(n, n + 1, () => 0), start: [0, 0], destination: [n - 1, n] };
  const [start] = places.splice(pick(0, places.length - 1), 1);
  return { rows, start, destination: places[pick(0, places.length - 1)] };
};
page({
  keep: 'the-maze-visualizer',
  start: { kind: 'queue', rows: ['00100', '00000', '00010', '11011', '00000'], start: [0, 4], destination: [3, 2] },
  boxes: { rows: cells({ rows: [1, 6], cols: [1, 7], allowed: '01', what: '0 for the floor and 1 for a wall' }), start: spot, destination: spot },
  settle({ rows, start, destination }, from) {
    for (const [place, name, [r, c]] of [['start', 'start', start], ['destination', 'goal', destination]]) {
      if (!rows[r]?.[c]) return { box: from === 'rows' ? from : place, why: `The ${name} has to be in the maze. Its rows go from 0 to ${rows.length - 1}, and its columns from 0 to ${rows[0].length - 1}.` };
      if (rows[r][c] === '1') return { box: from === 'rows' ? from : place, why: `There is a wall at (${r}, ${c}). The ${name} has to be on the floor.` };
    }
  },
  fills: {
    random: (pick, n) => anyMaze(pick, n, () => pick(0, 9) < 3 ? 1 : 0),
    few: (pick, n) => anyMaze(pick, n, () => pick(0, 9) < 1 ? 1 : 0),
    winding: (pick, n) => ({ rows: anyRows(n, n + 1, (r, c) => r % 2 === 0 || c === (r % 4 === 1 ? n : 0) ? 0 : 1), start: [0, 0], destination: [n - 1, n % 2 ? n % 4 === 1 ? n : 0 : n % 4 === 2 ? n : 0] })
  },
  size: ({ rows }) => rows.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'queue' || kind === 'deep' ? String(answer) : right ? 'Right by luck' : 'Wrong',
  readout: (s, { rows, start, destination }) => [`hasPath(${rows.length} × ${rows[0].length}, [${start}], [${destination}])`, s.done, s.stops, s.stops, s.stops === 1 ? 'stop' : 'stops'],
  words: { queue: 'less', seen: 'less', place: 'greater', r: 'less', c: 'less', row: 'greater', col: 'greater' },
  midway({ steps }) {                                 // the mistake, or the middle of the search
    const bad = steps.findIndex(s => s.bad), some = steps.findIndex(s => s.stops >= 5);
    return bad >= 0 ? bad : some >= 0 ? some : steps.length - 1;
  }
});
