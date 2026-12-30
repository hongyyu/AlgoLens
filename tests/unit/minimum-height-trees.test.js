/* Minimum Height Trees without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { PAIRS, pairsLine } from './java.js';
import { pageTests, someLinks } from './page.js';

const site = visualizer('minimum-height-trees', 'trace, listing, KINDS, layout, rng, LANE, anyLinks'), { trace } = site;
const inputs = [[4, [[1, 0], [1, 2], [1, 3]]], [6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]]], [1, []], [2, [[0, 1]]], [3, [[0, 1], [1, 2]]], [8, [[3, 0], [3, 1], [3, 2], [3, 4], [4, 5], [5, 6], [6, 7]]], [12, Array.from({ length: 11 }, (_, i) => [i, i + 1])]]
  .concat(someLinks(site, 310, { most: 12, joined: true, times: 240 }).map(([n, links]) => [n, links.slice(0, n - 1)])).map(([n, links]) => ({ n, links }));
// the longest way from every root, by going down from each of them
function lowest({ n, links }) {
  const high = (node, up) => Math.max(0, ...links.flatMap(([a, b]) => a === node && b !== up ? [b] : b === node && a !== up ? [a] : []).map(next => 1 + high(next, node))), all = Array.from({ length: n }, (_, i) => high(i, -1));
  return all.flatMap((v, i) => v === Math.min(...all) ? [i] : []);
}
const sorted = list => JSON.stringify(list.toSorted((a, b) => a - b));

pageTests(site, {
  inputs, accepts: (input, answer) => sorted(answer) === sorted(lowest(input)), solutions: ['leaves', 'path'], mistakes: { one: 70, most: 90 },
  java: { answer: 'static String answer(String line) { return new Solution().findMinHeightTrees(Pairs.n(line), Pairs.of(line)).toString().replace(" ", ""); }', more: PAIRS, line: pairsLine }
});

test('whatever is taken away has just one link left at that time, and one or two nodes stay', () => {
  for (const input of inputs) {
    const { n, links } = input, run = trace('leaves', input), about = JSON.stringify(input), there = at => Array.from({ length: n }, (_, i) => i).filter(i => !at[i].gone);
    let before = there(run.steps[0].at);
    for (const { i, at } of run.steps.slice(1, -1)) {
      const now = there(at);
      for (const node of before) if (!now.includes(node)) assert.equal(links.filter(([a, b]) => (a === node || b === node) && before.includes(a) && before.includes(b)).length, 1, `step ${i} on ${about}`);
      before = now;
    }
    assert.ok(before.length === 1 || before.length === 2, about);
  }
});
