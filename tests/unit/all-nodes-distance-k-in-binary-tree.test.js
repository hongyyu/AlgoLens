/* All Nodes Distance K in Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests, somePairs } from './page.js';

const site = visualizer('all-nodes-distance-k-in-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, onceTree, treeOf, mixed'), { trace, treeOf, LANE } = site;
const LIST = [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], inputs = [[5, 2], [3, 2], [5, 0], [7, 3], [7, 4], [1, 1]].map(([target, k]) => ({ list: LIST, target, k })).concat([{ list: [1], target: 1, k: 3 }, { list: [1], target: 1, k: 0 }], somePairs(site, 863).map(({ list, p }, i) => ({ list, target: p, k: i % 5 })));
// how far two nodes are from each other is how far each is below the lowest node above both
const distance = (a, b) => { const up = node => node ? [node, ...up(node.up)] : [], top = up(a).find(node => up(b).includes(node)); return a.deep + b.deep - 2 * top.deep; };
const want = ({ list, target, k }) => { const nodes = treeOf(list), from = nodes.find(({ val }) => val === target); return nodes.filter(node => distance(node, from) === k).map(({ val }) => val).sort((a, b) => a - b); };

pageTests(site, {
  inputs, want, accepts: (input, answer) => JSON.stringify(answer?.toSorted((a, b) => a - b)) === JSON.stringify(want(input)), solutions: ['queue', 'deep'], mistakes: { down: 100, back: 120 }, nested: ['deep', 'down'],
  java: { answer: `static TreeNode find(TreeNode node, int val) { if (node == null || node.val == val) return node; TreeNode left = find(node.left, val); return left != null ? left : find(node.right, val); }
        static String answer(String line) { String[] part = line.split(";"); TreeNode root = TreeNode.make(part[0]); return new Solution().distanceK(root, find(root, Integer.parseInt(part[1])), Integer.parseInt(part[2])).toString().replace(" ", ""); }`, more: TREE_NODE, line: ({ list, target, k }) => `${list.map(String).join()};${target};${k}` }
});

test('in the end, the blue nodes of the tree are the answer', () => {
  for (const { list, target, k } of inputs) for (const kind of ['queue', 'deep']) {
    const run = trace(kind, { list, target, k }), blue = treeOf(list).filter((_, id) => LANE[run.steps.at(-1).at[id].lane] === 'less').map(({ val }) => val);
    assert.deepEqual(blue.sort((a, b) => a - b), want({ list, target, k }), `${kind} on ${JSON.stringify({ list, target, k })}`);
  }
});
