/* Convert Sorted Array to Binary Search Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { TREE_NODE } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('convert-sorted-array-to-binary-search-tree', 'trace, listing, KINDS, layout, rng, LANE, treeOf'), { trace, rng, treeOf } = site;
const random = rng(108), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[-10, -3, 0, 5, 9]].concat(Array.from({ length: 44 }, (_, i) => { const all = new Set; while (all.size < 1 + i % 11) all.add(pick(-20, 40)); return [...all].sort((a, b) => a - b); })).map(list => ({ list }));
const inOrder = node => node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [], high = node => node ? 1 + Math.max(high(node.left), high(node.right)) : 0, even = node => !node || Math.abs(high(node.left) - high(node.right)) < 2 && even(node.left) && even(node.right);

pageTests(site, {
  // any search tree of these numbers will do, if both sides of every node are about equally high
  inputs, accepts: ({ list }, answer) => { const root = treeOf(answer)[0]; return String(inOrder(root)) === String(list) && even(root); }, solutions: ['middle', 'order'], mistakes: { line: 36, leaf: 45 }, nested: ['middle', 'order', 'line', 'leaf'], counts: ['deep'],
  java: { answer: `static String answer(String line) { return TreeNode.text(new Solution().sortedArrayToBST(Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray())); }`, more: TREE_NODE, line: ({ list }) => list.join() }
});

test('every node stands above its number, on its own level, and both solutions make the same tree', () => {
  for (const { list } of inputs) {
    const [a, b] = ['middle', 'order'].map(kind => trace(kind, { list })), about = `on ${list}`, deep = new Map(treeOf(a.answer).map(({ val, deep }) => [val, deep]));
    assert.deepEqual(a.answer, b.answer, about);
    for (const run of [a, b]) {
      const { at } = run.steps.at(-1), nodes = at.flatMap((place, id) => place.gone || place.sheet > 0 ? [] : [[place.col, place.row, run.blocks[id].marks[0]]]).sort(([a], [b]) => a - b);
      assert.deepEqual(nodes, list.map((v, i) => [i, deep.get(v), v]), about);
    }
  }
});
