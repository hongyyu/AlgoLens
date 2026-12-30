/* Kth Smallest Element in a BST without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { orderShown, partShown } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('kth-smallest-element-in-a-bst', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf'), { trace, treeOf } = site;
const inputs = [3, 4, 7].map(k => ({ list: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], k })).concat(someSorted(site, 230, (pick, all) => ({ k: pick(1, all.length) })));

pageTests(site, {
  inputs, want: ({ list, k }) => list.filter(v => v !== null).sort((a, b) => a - b)[k - 1], solutions: ['stack', 'count'], mistakes: { front: 120, same: 120 }, nested: ['count', 'same'],
  java: { answer: `static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().kthSmallest(TreeNode.make(part[0]), Integer.parseInt(part[1]))); }`, more: TREE_NODE, line: ({ list, k }) => `${list.map(String).join()} ${k}` }
});

test('the numbers come in order, and each side that is left has number k', () => {
  for (const input of inputs) {
    const nodes = treeOf(input.list), about = JSON.stringify(input), sorted = nodes.map(({ val }) => val).sort((a, b) => a - b);
    orderShown(trace('stack', input), nodes, about);
    const run = trace('count', input);
    partShown(run, nodes, site, about);
    // k is counted from the first number in the part of the tree that is left
    for (const { at, vars, i } of run.steps) if (vars.root) {
      const [val, k] = vars.root.match(/-?\d+/g).map(Number), part = node => node ? [...part(node.left), node.val, ...part(node.right)] : [], here = part(nodes.find(node => node.val === val));
      assert.equal(here[k - 1], sorted[input.k - 1], `step ${i}, ${about}`);
      assert.equal(at.length, run.blocks.length);
    }
  }
});
