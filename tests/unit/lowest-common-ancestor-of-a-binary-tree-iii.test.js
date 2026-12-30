/* Lowest Common Ancestor of a Binary Tree III without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests, somePairs } from './page.js';

const site = visualizer('lowest-common-ancestor-of-a-binary-tree-iii', 'trace, listing, KINDS, layout, rng, LANE, onceTree, treeOf, mixed'), { trace, treeOf, LANE } = site;
const inputs = [[5, 4], [4, 5], [5, 1], [3, 8], [7, 8]].map(([p, q]) => ({ list: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p, q })).concat(somePairs(site, 1650));
const up = node => node ? [node, ...up(node.up)] : [], nodeOf = (list, v) => treeOf(list).find(({ val }) => val === v);
// the last number that both ways down from the root have in common
const lowest = ({ list, p, q }) => { const [a, b] = [p, q].map(v => up(nodeOf(list, v)).map(({ val }) => val).reverse()); return a.filter((v, i) => v === b[i]).at(-1); };

pageTests(site, {
  inputs, want: lowest, solutions: ['two', 'set'], mistakes: { step: 100, above: 30 }, counts: ['moves'],
  java: { answer: `static Node find(Node node, int val) { if (node == null || node.val == val) return node; Node left = find(node.left, val); return left != null ? left : find(node.right, val); }
        static String answer(String line) { String[] part = line.split(";"); Node root = Node.make(part[0]); return String.valueOf(new Solution().lowestCommonAncestor(find(root, Integer.parseInt(part[1])), find(root, Integer.parseInt(part[2]))).val); }`,
    more: `class Node {
        public int val;
        public Node left, right, parent;
        static Node make(String text) {
          java.util.List<Node> nodes = new java.util.ArrayList<>();
          String[] part = text.split(",");
          for (int i = 0; i < part.length; i++) {
            if (part[i].equals("null")) continue;
            Node node = new Node();
            node.val = Integer.parseInt(part[i]);
            if (i > 0) { node.parent = nodes.get((i - 1) / 2); if (i % 2 == 1) node.parent.left = node; else node.parent.right = node; }
            nodes.add(node);
          }
          return nodes.get(0);
        }
      }`, line: ({ list, p, q }) => `${list.map(String).join()};${p};${q}` }
});

test('both pointers make the same number of moves, which is as long as both ways together at most', () => {
  for (const { list, p, q } of inputs) {
    const run = trace('two', { list, p, q }), [a, b] = [p, q].map(v => nodeOf(list, v).deep), meet = nodeOf(list, run.answer).deep;
    assert.equal(run.moves, a === b ? a - meet : a + b - meet + 2, JSON.stringify({ list, p, q }));
  }
});

test('every line leads from a node to its parent, and in the end the blue ones are the two ways up', () => {
  for (const { list, p, q } of inputs) for (const kind of ['two', 'set']) {
    const run = trace(kind, { list, p, q }), nodes = treeOf(list), last = run.steps.at(-1), blue = last.edges.filter(([,, lane]) => LANE[lane] === 'less').map(([from]) => nodes[from].val).sort();
    assert.deepEqual(last.edges.map(([from, to]) => [nodes[from].up, nodes[to]].map(({ val }) => val)).filter(([a, b]) => a !== b), []);
    assert.deepEqual(blue, [p, q].flatMap(v => up(nodeOf(list, v)).map(({ val }) => val)).filter((v, i, all) => all.indexOf(v) === all.lastIndexOf(v) && v !== run.answer).sort(), `${kind} on ${JSON.stringify({ list, p, q })}`);
  }
});
