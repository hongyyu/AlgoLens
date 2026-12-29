/* 3Sum without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('3sum', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(15), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[-1, 0, 1, 2, -1, -4], [0, 1, 1], [0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], [-2, 0, 1, 1, 2], [1, 2, 3], ...Array.from({ length: 240 }, (_, i) => { const far = 1 + i % 9; return Array.from({ length: 3 + i % 8 }, () => whole(-far, far)); })].map(list => ({ list }));
const threes = list => { const nums = list.toSorted((a, b) => a - b), found = new Set; for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) for (let k = j + 1; k < nums.length; k++) if (nums[i] + nums[j] + nums[k] === 0) found.add(`${nums[i]},${nums[j]},${nums[k]}`); return [...found].sort(); };

pageTests(site, {
  inputs, accepts: ({ list }, answer) => JSON.stringify(answer.map(three => three.join()).sort()) === JSON.stringify(threes(list)), solutions: ['ends', 'set'], mistakes: { twice: 60, first: 30 }, counts: ['looks'],
  java: {
    answer: 'static String answer(String line) { return new Solution().threeSum(Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray()).toString().replace(" ", ""); }',
    line: ({ list }) => list.join()
  }
});

test('the threes in front are those that were found so far, and each makes 0', () => {
  for (const { list } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { list });
    for (const step of run.steps) {
      const front = standing(run, step, run.board.sheets.length - 1), about = `step ${step.i}, ${kind} on ${list}`;
      assert.deepEqual(front, run.answer.slice(0, step.found).flat(), about);
      for (let k = 0; k < front.length; k += 3) assert.equal(front[k] + front[k + 1] + front[k + 2], 0, about);
    }
  }
});
