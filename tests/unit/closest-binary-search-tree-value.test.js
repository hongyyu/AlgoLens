/* Closest Binary Search Tree Value without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { orderShown, partShown } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('closest-binary-search-tree-value', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf'), { trace, treeOf } = site, numbers = list => list.filter(v => v !== null);
// any number with one decimal, whole ones, and the middle between two neighbors
const inputs = [{ list: [-5, -8, -2], target: -3.5 }, { list: [-5, -8, -2], target: -2.7 }, { list: [4, 2, 5, 1, 3], target: 3.714286 }].concat(someSorted(site, 270, (pick, all) => {
  const sorted = all.toSorted((a, b) => a - b), k = pick(1, Math.max(1, all.length - 1)), how = pick(0, 4);
  return { target: how === 0 && all.length > 1 ? (sorted[k - 1] + sorted[k]) / 2 : how === 1 ? pick(-2, 23) : pick(-20, 230) / 10 };
}));

pageTests(site, {
  inputs, want: ({ list, target }) => numbers(list).sort((a, b) => Math.abs(a - target) - Math.abs(b - target) || a - b)[0], solutions: ['walk', 'order'], mistakes: { last: 60, cut: 15 },
  java: { answer: `static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().closestValue(TreeNode.make(part[0]), Double.parseDouble(part[1]))); }`, more: TREE_NODE, line: ({ list, target }) => `${list.map(String).join()} ${target}` }
});

test('the pane stands between the numbers that are smaller and those that are larger', () => {
  for (const input of inputs) for (const kind of ['walk', 'order', 'last', 'cut']) {
    const nodes = treeOf(input.list), run = trace(kind, input), goal = kind === 'cut' ? Math.trunc(input.target) : input.target, about = `${kind} on ${JSON.stringify(input)}`;
    for (const [step, v] of [[run.steps[0], input.target], [run.steps.at(-2), goal], [run.steps.at(-1), input.target]]) nodes.forEach(({ val }, id) => assert.equal(Math.sign(val - v), Math.sign(step.at[id].col + .5 - step.line), `${val} and ${v}, ${about}`));
    if (kind === 'order') orderShown(run, nodes, about); else partShown(run, nodes, site, about, ({ closest }) => closest);
  }
});
