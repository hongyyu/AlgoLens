/* Number of Connected Components in an Undirected Graph without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { PAIRS, pairsLine } from './java.js';
import { pageTests, someLinks } from './page.js';

const site = visualizer('number-of-connected-components-in-an-undirected-graph', 'trace, listing, KINDS, layout, rng, LANE, anyLinks'), { trace } = site;
const inputs = [[5, [[0, 1], [1, 2], [3, 4]]], [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], [7, [[0, 1], [1, 2], [2, 0], [4, 3], [4, 5]]], [1, []], [4, []], [2, [[1, 0]]]].concat(someLinks(site, 323, { most: 10, more: 2 })).map(([n, links]) => ({ n, links }));
// takes one node after the other, and joins the groups of all that it is linked to
function components({ n, links }) {
  let groups = Array.from({ length: n }, (_, i) => [i]);
  for (const [a, b] of links) { const both = groups.filter(group => group.includes(a) || group.includes(b)); groups = [...groups.filter(group => !both.includes(group)), both.flat()]; }
  return groups.length;
}

pageTests(site, {
  inputs, want: components, solutions: ['queue', 'union'], mistakes: { one: 100, minus: 90 },
  java: { answer: 'static String answer(String line) { return "" + new Solution().countComponents(Pairs.n(line), Pairs.of(line)); }', more: PAIRS, line: pairsLine }
});

test('two nodes have the same parent at the top exactly when they hang together', () => {
  for (const input of inputs) {
    const { n, links } = input, run = trace('union', input), parent = standing(run, run.steps.at(-1), 1), top = i => parent[i] === i ? i : top(parent[i]), least = Array.from({ length: n }, (_, i) => i), about = JSON.stringify(input);
    for (let k = 0; k < n; k++) for (const [a, b] of links) least[a] = least[b] = Math.min(least[a], least[b]);
    for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) assert.equal(top(a) === top(b), least[a] === least[b], about);
  }
});
