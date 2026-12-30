/* Search in a Binary Search Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { partShown } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('search-in-a-binary-search-tree', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf, treeList'), { trace, treeOf, treeList, LANE } = site;
// two times out of three a number that is in the tree
const inputs = someSorted(site, 700, (pick, all) => ({ val: pick(0, 2) ? all[pick(0, all.length - 1)] : pick(0, 21) }));

pageTests(site, {
  inputs, want: ({ list, val }) => treeList(treeOf(list).find(node => node.val === val) || null), solutions: ['loop', 'deep'], mistakes: { lost: 120, turned: 120 }, nested: ['deep', 'lost'], counts: ['size'],
  java: { answer: `static String answer(String line) { String[] part = line.split(" "); return TreeNode.text(new Solution().searchBST(TreeNode.make(part[0]), Integer.parseInt(part[1]))); }`, more: TREE_NODE, line: ({ list, val }) => `${list.map(String).join()} ${val}` }
});

test('what is still possible is blue, and the number is always there if it is in the tree', () => {
  for (const input of inputs) for (const kind of ['loop', 'deep', 'lost', 'turned']) {
    const nodes = treeOf(input.list), run = trace(kind, input), k = nodes.findIndex(({ val }) => val === input.val), about = `${kind} on ${JSON.stringify(input)}`;
    partShown(run, nodes, site, about);
    // until the mistake, nobody loses it
    for (const { at, i, bad } of run.steps.slice(1)) { if (bad || k < 0 || kind === 'turned') break; assert.ok(LANE[at[k].lane] !== 'done', `step ${i}, ${about}`); }
  }
});
