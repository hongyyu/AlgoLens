/* 4Sum without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('4sum', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(18), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1, 0, -1, 0, -2, 2], 0], [[2, 2, 2, 2, 2], 8], [[2, -2, 0, 1, -1, -2], -3], [[1, -2, -5, -4, -3, 3, 3, 5], -11], [[0, 0, 0, 0], 1], [[0, 0, 0, 0, 0, 0, 0, 0], 0],
  ...Array.from({ length: 240 }, (_, i) => { const far = 1 + i % 7, list = Array.from({ length: 4 + i % 5 }, () => whole(-far, i % 3 ? far : 1)); return [list, i % 5 ? list[0] + list[1] + list[2] + list[3] : whole(-9, 9)]; })].map(([list, target]) => ({ list, target }));
function fours({ list, target }) {
  const nums = list.toSorted((a, b) => a - b), found = new Set, n = nums.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) for (let l = k + 1; l < n; l++) if (nums[i] + nums[j] + nums[k] + nums[l] === target) found.add([nums[i], nums[j], nums[k], nums[l]].join());
  return [...found].sort();
}

pageTests(site, {
  inputs, accepts: (input, answer) => JSON.stringify(answer.map(four => four.join()).sort()) === JSON.stringify(fours(input)), solutions: ['ends', 'down'], mistakes: { early: 50, skip: 60 }, counts: ['looks'],
  java: {
    answer: 'static String answer(String line) { String[] part = line.split(" "); return new Solution().fourSum(Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1])).toString().replace(" ", ""); }',
    line: ({ list, target }) => `${list.join()} ${target}`
  }
});

test('the fours in front are those that were found so far, and each makes the target', () => {
  for (const { list, target } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { list, target });
    for (const step of run.steps) {
      const front = standing(run, step, run.board.sheets.length - 1), about = `step ${step.i}, ${kind} on ${list}, ${target}`;
      assert.deepEqual(front, run.answer.slice(0, step.found).flat(), about);
      for (let k = 0; k < front.length; k += 4) assert.equal(front[k] + front[k + 1] + front[k + 2] + front[k + 3], target, about);
    }
  }
});
