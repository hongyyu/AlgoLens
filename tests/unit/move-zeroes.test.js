/* Move Zeroes without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('move-zeroes', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(283), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[0, 1, 0, 3, 12], [0], [7], [0, 0, 0], [1, 2, 3], [0, 0, 5], [5, 0, 0], [-1, 0, 2, 0, -3], ...Array.from({ length: 240 }, (_, i) => Array.from({ length: 1 + i % 14 }, () => whole(0, 1 + i % 4) ? whole(-9, 30) : 0))].map(list => ({ list }));
const moved = list => [...list.filter(v => v), ...list.filter(v => !v)];

pageTests(site, {
  inputs, want: ({ list }) => moved(list), solutions: ['swap', 'fill'], mistakes: { rest: 120, end: 80 }, counts: ['writes'],
  java: {
    answer: 'static String answer(String line) { int[] nums = Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray(); new Solution().moveZeroes(nums); return Arrays.toString(nums).replace(" ", ""); }',
    line: ({ list }) => list.join()
  }
});

test('at every step, the first k numbers are blue and are the first ones that are not 0', () => {
  for (const { list } of inputs) for (const kind of ['swap', 'fill', 'rest']) {
    const run = trace(kind, { list }), rest = list.filter(v => v);
    for (const step of run.steps) if (step.vars.loop) {
      const k = +step.vars.k.match(/\d+/)[0], lanes = step.at.filter(place => !place.gone).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]), about = `step ${step.i}, ${kind} on ${list}`;
      assert.deepEqual(standing(run, step, 0).slice(0, k), rest.slice(0, k), about);
      assert.ok(lanes.slice(0, k).every(lane => lane === 'less') && !lanes.slice(k).includes('less'), about);
      if (kind === 'swap') assert.deepEqual(standing(run, step, 0).sort((a, b) => a - b), list.toSorted((a, b) => a - b), `nothing is lost, ${about}`);
    }
  }
});

test('in the end the list on the sheet is the answer, and pink where it is wrong', () => {
  for (const { list } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { list }), last = run.steps.at(-1), want = moved(list), lanes = last.at.filter(place => !place.gone).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]);
    assert.deepEqual(standing(run, last, 0), run.answer, `${kind} on ${list}`);
    lanes.forEach((lane, i) => assert.equal(lane === 'equal', run.answer[i] !== want[i], `${kind} on ${list}`));
  }
});
