/* Inorder Successor in BST II without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests, someSorted } from './page.js';

const site = visualizer('inorder-successor-in-bst-ii', 'trace, listing, KINDS, layout, rng, LANE, sortedTree, treeOf'), { trace, treeOf, LANE } = site;
const inputs = [{ list: [15, 6, 18, 3, 9, 17, 20, 2, 4, 7, 13], p: 13 }].concat(someSorted(site, 510, (pick, all) => ({ p: all[pick(0, all.length - 1)] })));

pageTests(site, {
  inputs, want: ({ list, p }) => list.filter(v => v !== null && v > p).sort((a, b) => a - b)[0] ?? null, solutions: ['up', 'top'], mistakes: { parent: 50, down: 70 }, counts: ['moves'],
  java: { answer: `static String answer(String line) {
          String[] part = line.split(" "), list = part[0].split(",");
          List<Node> nodes = new ArrayList<>();
          Node start = null;
          for (int i = 0; i < list.length; i++) if (!list[i].equals("null")) {
            Node node = new Node(), up = null;
            node.val = Integer.parseInt(list[i]);
            if (i > 0) { up = nodes.get((i - 1) / 2); node.parent = up; if (i % 2 == 1) up.left = node; else up.right = node; }
            nodes.add(node);
            if (list[i].equals(part[1])) start = node;
          }
          Node next = new Solution().inorderSuccessor(start);
          return next == null ? "null" : String.valueOf(next.val);
        }`, more: 'class Node { public int val; public Node left, right, parent; }', line: ({ list, p }) => `${list.map(String).join()} ${p}` }
});

test('every step goes along one link of the tree, and all that is larger stands behind the pane', () => {
  for (const input of inputs) for (const kind of ['up', 'parent', 'down']) {
    const nodes = treeOf(input.list), run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
    let last = null;
    for (const { at, line, i, tags, moves } of run.steps) {
      nodes.forEach(({ val }, id) => assert.equal(at[id].col + .5 > line, val > input.p, `${val} in step ${i}, ${about}`));
      const now = tags.find(({ name }) => name === 'node'), node = now && nodes[now.id];
      if (!node) continue;
      if (last && node !== last.node) { assert.ok(node.up === last.node || last.node.up === node, `the way in step ${i}, ${about}`); assert.equal(moves, last.moves + 1, about); }
      assert.ok(['greater', 'equal'].includes(LANE[at[now.id].lane]), `the colour in step ${i}, ${about}`);
      last = { node, moves };
    }
  }
});
