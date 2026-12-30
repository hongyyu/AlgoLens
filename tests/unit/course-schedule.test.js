/* Course Schedule without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { PAIRS, pairsLine } from './java.js';
import { pageTests, someLinks } from './page.js';

const site = visualizer('course-schedule', 'trace, listing, KINDS, layout, rng, LANE, anyLinks'), { trace, rng, LANE } = site, random = rng(207);
const inputs = [[2, [[1, 0]]], [2, [[1, 0], [0, 1]]], [1, []], [3, []], [6, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3], [5, 4]]], [4, [[1, 0], [2, 1], [0, 2], [3, 2]]]]
  .concat(someLinks(site, 207, { ordered: true, more: 3 }).map(([n, links], i) => [n, i % 3 ? links : links.map(([a, b]) => random() < .3 ? [b, a] : [a, b])])).map(([n, links]) => ({ n, links }));
// takes a course that needs nothing out of the list, as long as there is one
function canFinish({ n, links }) {
  let left = Array.from({ length: n }, (_, i) => i);
  for (let free; (free = left.filter(i => !links.some(([a, b]) => a === i && left.includes(b)))).length;) left = left.filter(i => !free.includes(i));
  return !left.length;
}

pageTests(site, {
  inputs, want: canFinish, solutions: ['queue', 'deep'], mistakes: { seen: 90, union: 70 },
  java: { answer: 'static String answer(String line) { return "" + new Solution().canFinish(Pairs.n(line), Pairs.of(line)); }', more: PAIRS, line: pairsLine }
});

test('when not all courses can be taken, the amber arrows at the end are a circle', () => {
  let circles = 0;
  for (const input of inputs) for (const kind of ['queue', 'deep']) {
    const run = trace(kind, input), ring = run.steps.at(-1).edges.filter(([,, lane]) => LANE[lane] === 'greater'), about = `${kind} on ${JSON.stringify(input)}`;
    assert.equal(ring.length > 0, !run.answer, about);
    if (!ring.length) continue;
    circles++;
    const next = new Map(ring), first = ring[0][0], seen = [first];
    for (let at = next.get(first); at !== first; at = next.get(at)) { assert.ok(at !== undefined && !seen.includes(at), about); seen.push(at); }
    assert.equal(seen.length, ring.length, about);
  }
  assert.ok(circles > 20, `${circles}`);
});
