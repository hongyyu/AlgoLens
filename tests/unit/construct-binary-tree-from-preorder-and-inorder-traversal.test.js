/* Construct Binary Tree from Preorder and Inorder Traversal without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('construct-binary-tree-from-preorder-and-inorder-traversal', 'trace, listing, KINDS, layout, rng, LANE, onceTree, treeOf, treeOfRows, fitRows'), { trace, treeOf, treeOfRows, fitRows, rng, onceTree } = site;
const random = rng(105), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), lists = [[3, 9, 20, 4, null, 15, 7, null, null, null, 8], [3, 9, 20, null, null, 15, 7], [1], [1, 2], [1, null, 2]].concat(Array.from({ length: 200 }, (_, i) => onceTree(pick, 1 + i % 13, 5, i % 3 === 0)));
const pre = node => node ? [node.val, ...pre(node.left), ...pre(node.right)] : [], mid = node => node ? [...mid(node.left), node.val, ...mid(node.right)] : [];
const inputs = lists.map(list => { const [root] = treeOf(list); return { pre: pre(root), mid: mid(root), list }; });

pageTests(site, {
  inputs, want: ({ list }) => list, solutions: ['split', 'stack'], mistakes: { size: 80, right: 100 }, nested: ['split', 'size', 'right'],
  java: { answer: 'static String answer(String line) { int[][] rows = Arrays.stream(line.split(";")).map(row -> Arrays.stream(row.split(",")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new); return TreeNode.text(new Solution().buildTree(rows[0], rows[1])); }', more: TREE_NODE, line: ({ pre, mid }) => `${pre.join()};${mid.join()}` }
});

test('both rows stay as they are, and every step of a solution has one node more in the tree', () => {
  for (const input of inputs) for (const kind of ['split', 'stack']) {
    const run = trace(kind, input), nodes = step => step.at.filter(place => !place.gone && place.sheet === 0).length;
    run.steps.slice(1, -1).forEach((step, i) => assert.deepEqual([nodes(step), step.made, standing(run, step, 1), standing(run, step, 2)], [i + 1, i + 1, input.pre, input.mid], `step ${step.i}, ${kind} on ${JSON.stringify(input)}`));
  }
});

test('two rows are only taken if they belong to one tree', () => {
  assert.deepEqual([[[1, 2, 3], [2, 1, 3]], [[1, 2, 3], [3, 1, 2]], [[1, 2, 3], [3, 2, 1]], [[1, 2, 3], [1, 2, 3]]].map(([pre, mid]) => fitRows(treeOfRows(pre, mid))), [true, false, true, true]);
  for (const { pre, mid } of inputs) assert.ok(fitRows(treeOfRows(pre, mid)));
});
