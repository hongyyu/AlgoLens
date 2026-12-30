/* Lowest Common Ancestor of a Binary Search Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { partShown } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('lowest-common-ancestor-of-a-binary-search-tree', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf, mixed'), { trace, treeOf, mixed, LANE } = site;
const inputs = [{ list: [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p: 4, q: 2 }].concat(someSorted(site, 235, (pick, all) => { const [p, q] = mixed(pick, all); return { p, q }; }, { least: 2 }));
// the nodes from the root down to a number
const way = (list, v) => { const all = []; for (let node = treeOf(list).find(({ val }) => val === v); node; node = node.up) all.unshift(node.val); return all; };

pageTests(site, {
  inputs, want: ({ list, p, q }) => way(list, p).filter(v => way(list, q).includes(v)).at(-1), solutions: ['one', 'ways'], mistakes: { order: 90, below: 60 },
  java: { answer: `static String answer(String line) {
          String[] part = line.split(" ");
          List<TreeNode> nodes = new ArrayList<>(List.of(TreeNode.make(part[0])));
          for (int i = 0; i < nodes.size(); i++) for (TreeNode kid : new TreeNode[] { nodes.get(i).left, nodes.get(i).right }) if (kid != null) nodes.add(kid);
          TreeNode[] two = new TreeNode[2];
          for (TreeNode node : nodes) for (int k = 0; k < 2; k++) if (node.val == Integer.parseInt(part[k + 1])) two[k] = node;
          return String.valueOf(new Solution().lowestCommonAncestor(nodes.get(0), two[0], two[1]).val);
        }`, more: TREE_NODE, line: ({ list, p, q }) => `${list.map(String).join()} ${p} ${q}` }
});

test('what is still possible is blue, and the two ways stand in the two rows', () => {
  for (const input of inputs) {
    const nodes = treeOf(input.list), about = JSON.stringify(input);
    for (const kind of ['one', 'order', 'below']) partShown(trace(kind, input), nodes, site, `${kind} on ${about}`);
    const run = trace('ways', input), { at } = run.steps[3], row = k => at.map((place, id) => ({ ...place, v: run.blocks[id].marks[0] })).filter(place => !place.gone && place.sheet === 1 && place.row === k).sort((a, b) => a.col - b.col).map(({ v }) => v);
    assert.deepEqual([row(0), row(1)], [way(input.list, input.p), way(input.list, input.q)], about);
    assert.ok(run.steps.at(-1).at.slice(0, nodes.length).every(({ lane }, id) => LANE[lane] !== 'less' || [input.p, input.q].some(v => way(input.list, v).includes(nodes[id].val))), about);
  }
});
