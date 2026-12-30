/* Sequence Reconstruction without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('sequence-reconstruction', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(444), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [{ nums: [1, 2, 3], list: [[1, 2], [1, 3]] }, { nums: [1, 2, 3], list: [[1, 2]] }, { nums: [1, 2, 3], list: [[1, 2], [1, 3], [2, 3]] }, { nums: [4, 1, 5, 2, 6, 3], list: [[5, 2, 6, 3], [4, 1, 5, 2]] }, { nums: [4, 1, 5, 2, 3, 6], list: [[4, 1, 5, 2], [5, 2, 3], [2, 6]] }, { nums: [1], list: [[1]] }]
  .concat(Array.from({ length: 260 }, (_, i) => {
    const n = 1 + i % 7, nums = i % 2 ? Array.from({ length: n }, (_, i) => i + 1) : Array.from({ length: n }, (_, i) => [random(), i + 1]).sort(([a], [b]) => a - b).map(([, v]) => v);
    const list = Array.from({ length: pick(1, 5) }, () => i % 3 ? nums.filter(() => random() < .7) : nums.slice(pick(0, n >> 1), pick(n >> 1, n) + 1)).filter(({ length }) => length);
    return { nums, list: list.length ? list : [[1]] };
  }));
// counts the orders that fit all sequences, up to two of them
function onlyOne({ nums, list }) {
  let found = 0;
  const go = left => { if (!left.length) found++; for (const v of left) if (found < 2 && list.every(sequence => !sequence.includes(v) || sequence.slice(0, sequence.indexOf(v)).every(before => !left.includes(before)))) go(left.filter(other => other !== v)); };
  go(nums);
  return found === 1;
}

pageTests(site, {
  inputs, want: onlyOne, solutions: ['queue', 'pairs'], mistakes: { any: 30, whole: 25 },
  java: { answer: 'static String answer(String line) { String[] part = line.split("/"); int[] nums = Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(); List<List<Integer>> sequences = new ArrayList<>(); for (String text : part[1].split(";")) sequences.add(Arrays.stream(text.split(",")).map(Integer::valueOf).toList()); return "" + new Solution().sequenceReconstruction(nums, sequences); }', line: ({ nums, list }) => `${nums}/${list.map(String).join(';')}` }
});

test('two numbers side by side in nums are linked at the end exactly when some sequence has them side by side', () => {
  for (const input of inputs) {
    const { nums, list } = input, { steps, blocks } = trace('pairs', input), about = JSON.stringify(input);
    const linked = steps.at(-1).edges.map(([a, b]) => `${blocks[a].marks[0]} ${blocks[b].marks[0]}`).sort(), wanted = nums.slice(1).flatMap((v, i) => list.some(sequence => sequence.some((x, k) => x === nums[i] && sequence[k + 1] === v)) ? [`${nums[i]} ${v}`] : []).sort();
    assert.deepEqual(linked, wanted, about);
  }
});
