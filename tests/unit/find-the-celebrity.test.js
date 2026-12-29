/* Find the Celebrity without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('find-the-celebrity', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(277), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), table = (n, cell) => Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => a === b ? 1 : cell(a, b)));
const all = n => Array.from({ length: 2 ** (n * n - n) }, (_, bits) => table(n, () => { const bit = bits % 2; bits = bits >> 1; return bit; }));
const inputs = [...all(2), ...all(3), ...Array.from({ length: 200 }, (_, i) => { const n = 4 + i % 3, c = whole(0, n - 1), odd = whole(0, n * 3); return table(n, (a, b) => b === c ? +(a !== odd) : a === c ? +(b === odd - n) : whole(0, 1)); })].map(list => ({ list }));
const celebrity = ({ list }) => list.findIndex((row, c) => list.every((other, i) => i === c || other[c] && !row[i]));

pageTests(site, {
  inputs, want: celebrity, solutions: ['ends', 'pass'], mistakes: { check: 60, self: 60 }, counts: ['asked'],
  java: {
    answer: `static String answer(String line) {
      Relation.graph = Arrays.stream(line.split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
      Relation.asked = 0;
      return Arrays.asList(new Solution().findCelebrity(Relation.graph.length), Relation.asked).toString().replace(" ", "");
    }`,
    more: `class Relation {
      static int[][] graph;
      static int asked;
      boolean knows(int a, int b) { asked++; return graph[a][b] == 1; }
    }`,
    line: ({ list }) => list.join(';'), also: ['asked']
  }
});

test('it asks fewer than three questions for each person, and never rules out the celebrity', () => {
  for (const { list } of inputs) for (const kind of ['ends', 'pass']) {
    const run = trace(kind, { list }), n = list.length, c = celebrity({ list }), about = `${kind} on ${JSON.stringify(list)}`;
    assert.ok(run.asked <= 3 * (n - 1), about);
    if (c >= 0) for (const { i, at } of run.steps) assert.ok(i === 0 || LANE[at[c].lane] !== 'done', `step ${i}, ${about}`);
  }
});

test('in the end the row and the column of the celebrity are blue', () => {
  for (const { list } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { list }), n = list.length, c = celebrity({ list }), cells = run.steps.at(-1).at.slice(n);
    const blue = cells.flatMap(({ lane, row, col }) => LANE[lane] === 'less' ? [`${row},${col - 1}`] : []), others = [...Array(n).keys()].filter(i => c >= 0 && i !== c);
    assert.deepEqual(blue.sort(), others.flatMap(i => [`${c},${i}`, `${i},${c}`]).sort(), `${kind} on ${JSON.stringify(list)}`);
  }
});
