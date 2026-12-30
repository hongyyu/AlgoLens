/* Clone Binary Tree With Random Pointer without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('clone-binary-tree-with-random-pointer', 'trace, listing, KINDS, layout, rng, LANE, anyTree'), { trace, rng, anyTree, LANE } = site;
const random = rng(1485), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[3, 4], [5, 2], [4, 0], [5, 0], [6, 1]], [[1, null], null, [4, 3], [7, 0]], [[1, 0]], [[1, null]], [[1, 1], [1, 0]]]
  .concat(Array.from({ length: 220 }, (_, i) => { const list = anyTree(pick, 1 + i % 9, 4, i % 3 === 0, () => pick(1, i % 2 ? 4 : 20)), places = list.flatMap((v, k) => v === null ? [] : k); return list.map(v => v === null ? null : [v, pick(0, 3) ? places[pick(0, places.length - 1)] : null]); })).map(list => ({ list }));

pageTests(site, {
  inputs, want: ({ list }) => list, solutions: ['once', 'twice'], mistakes: { extra: 180, value: 70 }, nested: ['once', 'twice', 'extra', 'value'], counts: ['pointers'],
  java: { answer: `static String answer(String line) {
          List<Node> all = new ArrayList<>(), nodes = new ArrayList<>();
          String[] part = line.split(";");
          for (String text : part) { Node node = text.equals("null") ? null : new Node(Integer.parseInt(text.split(",")[0])); if (!all.isEmpty()) { Node up = nodes.get((all.size() - 1) / 2); if (all.size() % 2 == 1) up.left = node; else up.right = node; } all.add(node); if (node != null) nodes.add(node); }
          for (int i = 0; i < part.length; i++) if (all.get(i) != null && !part[i].endsWith("null")) all.get(i).random = all.get(Integer.parseInt(part[i].split(",")[1]));
          List<NodeCopy> copy = new ArrayList<>();
          copy.add(new Solution().copyRandomBinaryTree(nodes.get(0)));
          for (int i = 0; i < copy.size(); i++) if (copy.get(i) != null) { copy.add(copy.get(i).left); copy.add(copy.get(i).right); }
          while (copy.get(copy.size() - 1) == null) copy.remove(copy.size() - 1);
          StringJoiner out = new StringJoiner(",", "[", "]");
          for (NodeCopy node : copy) out.add(node == null ? "null" : "[" + node.val + "," + (node.random == null ? "null" : copy.indexOf(node.random)) + "]");
          return out.toString();
        }`,
    more: `class Node { int val; Node left, right, random; Node(int val) { this.val = val; } }
      class NodeCopy { int val; NodeCopy left, right, random; NodeCopy(int val) { this.val = val; } }`, line: ({ list }) => list.map(one => one === null ? 'null' : one.map(String).join()).join(';') }
});

test('in the end, both trees have the same lines and arrows', () => {
  for (const { list } of inputs) for (const kind of ['once', 'twice']) {
    const { steps } = trace(kind, { list }), n = list.filter(Boolean).length, lines = steps.at(-1).edges.map(([a, b, , head]) => [a, b, !!head]), old = lines.filter(([a]) => a < n), copy = lines.filter(([a]) => a >= n).map(([a, b, head]) => [a - n, b - n, head]);
    assert.deepEqual(copy.map(String).sort(), old.map(String).sort(), `${kind} on ${JSON.stringify(list)}`);
    assert.ok(steps.at(-1).at.slice(n, n * 2).every(({ gone, lane }) => !gone && LANE[lane] === 'less'));
  }
});
