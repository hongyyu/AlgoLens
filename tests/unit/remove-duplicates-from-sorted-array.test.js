/* Remove Duplicates from Sorted Array without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('remove-duplicates-from-sorted-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(26), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[1, 1, 2], [0, 0, 1, 1, 1, 2, 2, 3, 3, 4], [5], [7, 7, 7], [-3, -3, 2, 5, 5, 5, 17, 40, 40], ...Array.from({ length: 240 }, (_, i) => Array.from({ length: 1 + i % 14 }, () => whole(i % 3 ? -20 : 0, 3 + i % 60)).sort((a, b) => a - b))].map(list => ({ list }));
const once = list => [...new Set(list)];

pageTests(site, {
  inputs, want: ({ list }) => [once(list).length, once(list)], solutions: ['write', 'tree'], mistakes: { hash: 80, short: 245 }, counts: ['writes'],
  java: {
    answer: 'static String answer(String line) { int[] nums = Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray(); int k = new Solution().removeDuplicates(nums); return "[" + k + "," + Arrays.toString(Arrays.copyOf(nums, k)).replace(" ", "") + "]"; }',
    line: ({ list }) => list.join()
  }
});

test('the numbers that stay are blue, at the front and in order', () => {
  for (const { list } of inputs) for (const kind of ['write', 'tree', 'short']) {
    const run = trace(kind, { list });
    for (const step of run.steps.slice(0, -1)) if (step.kept && !step.bad) {
      const lanes = step.at.filter(place => !place.gone && place.sheet === 0).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]), about = `step ${step.i}, ${kind} on ${list}`;
      assert.deepEqual(standing(run, step, 0).slice(0, step.kept), once(list).slice(0, step.kept), about);
      assert.ok(lanes.slice(0, step.kept).every(lane => lane === 'less') && !lanes.slice(step.kept).includes('less'), about);
    }
  }
});

test('the set has every number that was read once', () => {
  for (const { list } of inputs) for (const kind of ['tree', 'hash']) {
    const run = trace(kind, { list });
    for (const step of run.steps) if (step.lines[0] === 'add') assert.deepEqual(standing(run, step, 1).sort((a, b) => a - b), once(list.slice(0, step.read)), `step ${step.i}, ${kind} on ${list}`);
  }
});
