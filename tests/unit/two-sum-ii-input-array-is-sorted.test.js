/* Two Sum II - Input Array Is Sorted without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('two-sum-ii-input-array-is-sorted', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(167), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[2, 7, 11, 15], 9], [[2, 3, 4], 6], [[-1, 0], -1], [[1, 3, 4, 6, 8, 11, 13], 10], [[1, 3], 10], [[5, 5], 10],
  ...Array.from({ length: 240 }, (_, i) => { const list = Array.from({ length: 2 + i % 13 }, () => whole(-9, 9 + i % 30)).sort((a, b) => a - b), a = whole(0, list.length - 2), b = whole(a + 1, list.length - 1); return [list, i % 6 ? list[a] + list[b] : whole(-20, 60)]; })].map(([list, target]) => ({ list, target }));
const makes = ({ list, target }, [i, j]) => i >= 1 && i < j && j <= list.length && list[i - 1] + list[j - 1] === target;
const some = ({ list, target }) => list.some((a, i) => list.some((b, j) => i < j && a + b === target));

pageTests(site, {
  inputs, accepts: (input, answer) => answer.length ? makes(input, answer) : !some(input), solutions: ['ends', 'half'], mistakes: { zero: 180, swap: 120 }, counts: ['looks'],
  java: {
    answer: 'static String answer(String line) { String[] part = line.split(" "); return Arrays.toString(new Solution().twoSum(Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1]))).replace(" ", ""); }',
    line: ({ list, target }) => `${list.join()} ${target}`
  }
});

test('what lies outside of the two pointers is white, and never belongs to a pair', () => {
  for (const { list, target } of inputs) for (const { i, at, vars } of trace('ends', { list, target }).steps) if (vars.start) {
    const [left, right] = vars.start.match(/-?\d+/g).map(Number), about = `step ${i} on ${list}, ${target}`;
    list.forEach((v, k) => {
      if (k >= left && k <= right) return;
      assert.equal(LANE[at[k].lane], 'done', about);
      const partner = list.findIndex((u, j) => j !== k && u + v === target);
      if (partner >= 0) assert.ok(list[left] + list[right] === target || list.slice(left, right + 1).some((u, j, rest) => rest.some((x, m) => m > j && u + x === target)), `nothing is lost, ${about}`);
    });
  }
});
