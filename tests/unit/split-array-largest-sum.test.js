/* Split Array Largest Sum without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('split-array-largest-sum', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, layout } = site;
const random = rng(410), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), sum = list => list.reduce((a, b) => a + b, 0);
const inputs = [[[7, 2, 5, 10, 8], 2], [[1, 2, 3, 4, 5], 2], [[1, 4, 4], 3], [[5], 1], [[2, 7, 10, 3, 8, 2, 5], 3], [[12, 12, 12, 12, 12, 12, 12, 12], 5], [[1, 1, 1, 1, 1, 1, 1, 12], 1], ...Array.from({ length: 260 }, (_, i) => { const n = 1 + i % 8; return [Array.from({ length: n }, () => whole(1, 12)), whole(1, Math.min(5, n))]; })].map(([list, k]) => ({ list, k }));
// every way to cut the list
const best = (list, k) => k === 1 ? sum(list) : Math.min(...list.slice(0, list.length - k + 1).map((_, i) => Math.max(sum(list.slice(0, i + 1)), best(list.slice(i + 1), k - 1))));

pageTests(site, {
  inputs, want: ({ list, k }) => best(list, k), solutions: ['search', 'table'], mistakes: { cuts: 150, even: 60 }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      return String.valueOf(new Solution().splitArray(Arrays.stream(part[1].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[0])));
    }`,
    line: ({ list, k }) => `${k} ${list}`
  }
});

test('the parts lie in rows, in the order of the list, and none crosses the pane while one is packed', () => {
  for (const kind of ['search', 'cuts', 'even']) for (const input of inputs) {
    const run = trace(kind, input), n = input.list.length, about = `${kind} on ${JSON.stringify(input)}`, unit = run.board.sheets[0].cols / sum(input.list);
    for (const step of run.steps) {
      const bars = step.at.slice(0, n), places = bars.map((_, id) => layout.place(run, step, id)), start = i => places[i].x - places[i].w / 2;
      bars.forEach(({ row, w }, i) => {
        assert.ok(Math.abs(w - input.list[i] * unit) < .061, about);
        if (i) assert.ok(row === bars[i - 1].row ? start(i) > start(i - 1) : row > bars[i - 1].row, `number ${i} in step ${step.i}, ${about}`);
      });
      if (kind === 'search' && step.line !== null) {
        const pane = layout.line(run, step);
        assert.ok(places.every(place => place.x + place.w / 2 < pane + .03), `a part crosses the pane in step ${step.i}, ${about}`);
      }
    }
  }
});

test('the table has the best largest sum for every beginning of the list', () => {
  for (const input of inputs) {
    const { list, k } = input, run = trace('table', input), cells = Array.from({ length: k }, (_, j) => list.slice(j).map((_, i) => best(list.slice(0, i + j + 1), j + 1))).flat();
    assert.deepEqual(standing(run, run.steps.at(-1), 1), cells, JSON.stringify(input));
    assert.equal(run.rounds, cells.length);
  }
});
