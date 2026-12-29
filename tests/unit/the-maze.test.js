/* The Maze without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRID } from './java.js';
import { pageTests, someGrids } from './page.js';

const site = visualizer('the-maze', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(490), one = list => list[Math.floor(random() * list.length)], floor = rows => rows.flatMap((row, r) => [...row].flatMap((mark, c) => mark === '0' ? [[r, c]] : []));
const example = ['00100', '00000', '00010', '11011', '00000'];
const inputs = [{ rows: example, start: [0, 4], destination: [4, 4] }, { rows: example, start: [0, 4], destination: [3, 2] }, { rows: ['00000', '11001', '00000', '01001', '01000'], start: [4, 3], destination: [0, 1] }]
  .concat(someGrids(site, 490, { most: [6, 7], marks: '01', times: 260 }).filter(rows => floor(rows).length).map(rows => ({ rows, start: one(floor(rows)), destination: one(floor(rows)) })));
// every place where the ball can stop, by trying all of them until there are no new ones
function hasPath({ rows, start, destination }) {
  const stops = new Set([start.join()]);
  for (let size = 0; size < stops.size;) {
    size = stops.size;
    for (const stop of [...stops]) for (const [down, right] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let [r, c] = stop.split(',').map(Number); while (rows[r + down]?.[c + right] === '0') { r += down; c += right; } stops.add(`${r},${c}`); }
  }
  return stops.has(destination.join());
}

pageTests(site, {
  inputs, want: hasPath, solutions: ['queue', 'deep'], mistakes: { cells: 40, pass: 25 }, counts: ['stops'],
  java: { answer: 'static String answer(String line) { String[] part = line.split("/"); return "" + new Solution().hasPath(Grid.numbers(part[0]), at(part[1]), at(part[2])); }\n        static int[] at(String text) { return Arrays.stream(text.split(",")).mapToInt(Integer::parseInt).toArray(); }', more: GRID, line: ({ rows, start, destination }) => `${rows.join(' ')}/${start}/${destination}` }
});

test('every arrow follows a roll that ends at something in the way, and both solutions know the same stops when there is no path', () => {
  for (const input of inputs) {
    const { rows } = input, n = rows[0].length, runs = ['queue', 'deep'].map(kind => trace(kind, input)), about = JSON.stringify(input);
    if (!runs[0].answer) assert.equal(runs[0].stops, runs[1].stops, about);
    for (const run of runs) for (const [a, b] of run.steps.at(-1).edges) {
      const [[r, c], [y, x]] = [a, b].map(id => [Math.floor(id / n), id % n]), [down, right] = [Math.sign(y - r), Math.sign(x - c)];
      assert.ok((r === y) !== (c === x) && rows[y + down]?.[x + right] !== '0', about);
      for (let [i, k] = [r, c]; i !== y || k !== x; i += down, k += right) assert.equal(rows[i][k], '0', about);
    }
  }
});
