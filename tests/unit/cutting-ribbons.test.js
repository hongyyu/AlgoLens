/* Cutting Ribbons without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('cutting-ribbons', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, layout, LANE } = site;
const random = rng(1891), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), pieces = (list, length) => list.reduce((sum, ribbon) => sum + Math.floor(ribbon / length), 0);
const inputs = [[[9, 7, 5], 3], [[7, 5, 9], 4], [[5, 7, 9], 22], [[1], 1], [[1], 2], [[12], 12], [[12, 12, 12, 12, 12, 12], 40], [[11, 8, 7, 5], 3], ...Array.from({ length: 280 }, (_, i) => [Array.from({ length: 1 + i % 6 }, () => whole(1, 12)), whole(1, 1 + i % 24)])].map(([list, k]) => ({ list, k }));
const longest = ({ list, k }) => { let length = Math.max(...list); while (length && pieces(list, length) < k) length--; return length; };

pageTests(site, {
  inputs, want: longest, solutions: ['search', 'each'], mistakes: { join: 120, just: 50 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      return String.valueOf(new Solution().maxLength(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
    }`,
    line: ({ list, k }) => `${k} ${list}`
  }
});

test('the pieces of every ribbon lie one behind the other, and are as long together as the ribbon', () => {
  for (const kind of ['search', 'each', 'join', 'just']) for (const input of inputs) {
    const run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
    for (const step of run.steps) {
      const places = step.at.map((_, id) => layout.place(run, step, id)).filter((place, id) => !place.gone && !step.at[id].sheet), rows = [...new Set(places.map(({ z }) => z))].sort((a, b) => a - b);
      assert.equal(rows.length, input.list.length, about);
      rows.forEach((z, r) => {
        const row = places.filter(place => place.z === z).sort((a, b) => a.x - b.x), ribbon = input.list[r];
        assert.equal(row.reduce((sum, { marks: [size] }) => sum + size, 0), ribbon, `row ${r} in step ${step.i}, ${about}`);
        row.forEach((place, i) => {
          assert.ok(Math.abs(place.w - place.marks[0]) < .061, about);
          if (i) assert.ok(Math.abs(place.x - place.w / 2 - row[i - 1].x - row[i - 1].w / 2 - .06) < 1e-9, `a gap in step ${step.i}, ${about}`);
        });
        const length = row[0].marks[0];
        if (row.length > 1) for (const { marks: [size], lane } of row) assert.equal(LANE[lane] === 'done', size !== length, about);
      });
    }
  }
});

test('stopping at just k is wrong when a longer piece gives k as well', () => {
  for (const input of inputs) {
    const { answer, right } = trace('just', input);
    assert.equal(right, !answer || pieces(input.list, answer + 1) < input.k, JSON.stringify(input));
  }
});
