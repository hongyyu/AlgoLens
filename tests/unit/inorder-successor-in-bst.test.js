/* Inorder Successor in BST without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { orderShown, partShown } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('inorder-successor-in-bst', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf'), { trace, treeOf } = site;
const inputs = [{ list: [20, 8, 22, 4, 12, null, null, null, null, 10, 14], p: 10 }].concat(someSorted(site, 285, (pick, all) => ({ p: all[pick(0, all.length - 1)] })));

pageTests(site, {
  inputs, want: ({ list, p }) => list.filter(v => v !== null && v > p).sort((a, b) => a - b)[0] ?? null, solutions: ['walk', 'order'], mistakes: { first: 70, last: 110 },
  java: { answer: `static String answer(String line) {
          String[] part = line.split(" ");
          TreeNode root = TreeNode.make(part[0]), p = root;
          while (p.val != Integer.parseInt(part[1])) p = Integer.parseInt(part[1]) < p.val ? p.left : p.right;
          TreeNode next = new Solution().inorderSuccessor(root, p);
          return next == null ? "null" : String.valueOf(next.val);
        }`, more: TREE_NODE, line: ({ list, p }) => `${list.map(String).join()} ${p}` }
});

test('all that is larger than p stands behind the pane, and the answer is the first one there', () => {
  for (const input of inputs) for (const kind of ['walk', 'order', 'first', 'last']) {
    const nodes = treeOf(input.list), run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
    for (const { at, line, i } of run.steps) nodes.forEach(({ val }, id) => assert.equal(at[id].col + .5 > line, val > input.p, `${val} in step ${i}, ${about}`));
    if (kind === 'order') orderShown(run, nodes, about); else if (kind !== 'first') partShown(run, nodes, site, about, ({ best }) => best);
  }
});
