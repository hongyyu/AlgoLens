/* Course Schedule II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { PAIRS, pairsLine } from './java.js';
import { pageTests, someLinks } from './page.js';

const site = visualizer('course-schedule-ii', 'trace, listing, KINDS, layout, rng, LANE, anyLinks'), { trace, rng } = site, random = rng(210);
const inputs = [[2, [[1, 0]]], [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], [1, []], [2, [[1, 0], [0, 1]]], [3, []], [6, [[1, 0], [3, 0], [2, 1], [3, 2], [4, 3], [5, 2]]], [4, [[1, 0], [2, 1], [0, 2], [3, 2]]]]
  .concat(someLinks(site, 210, { ordered: true, more: 3 }).map(([n, links], i) => [n, i % 3 ? links : links.map(([a, b]) => random() < .3 ? [b, a] : [a, b])])).map(([n, links]) => ({ n, links }));
// walks along the order, and every course has to find all that it needs behind it. If there is none, some courses go round in a circle for ever
function accepts({ n, links }, order) {
  if (order.length) { const taken = new Set; for (const i of order) { if (links.some(([a, b]) => a === i && !taken.has(b))) return false; taken.add(i); } return taken.size === n && order.length === n; }
  let left = Array.from({ length: n }, (_, i) => i);
  for (let free; (free = left.filter(i => !links.some(([a, b]) => a === i && left.includes(b)))).length;) left = left.filter(i => !free.includes(i));
  return left.length > 0;
}

pageTests(site, {
  inputs, accepts, solutions: ['queue', 'deep'], mistakes: { early: 30, turn: 130 },
  java: { answer: 'static String answer(String line) { return Arrays.toString(new Solution().findOrder(Pairs.n(line), Pairs.of(line))).replace(" ", ""); }', more: PAIRS, line: pairsLine }
});

test('the order fills up from the front with a queue and from the back with recursion, and shows the answer at the end', () => {
  for (const input of inputs) for (const [kind, side] of [['queue', 0], ['deep', -1]]) {
    const run = trace(kind, input), sheet = run.board.sheets.length - 1, about = `${kind} on ${JSON.stringify(input)}`;
    if (run.answer.length) assert.deepEqual(standing(run, run.steps.at(-1), sheet), run.answer, about);
    let before = [];
    for (const step of run.steps) { const now = standing(run, step, sheet), rest = side ? now.slice(now.length - before.length) : now.slice(0, before.length); assert.deepEqual(rest, before, `step ${step.i}, ${about}`); before = now; }
  }
});
