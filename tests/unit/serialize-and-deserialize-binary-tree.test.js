/* Serialize and Deserialize Binary Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests, someTrees } from './page.js';

const site = visualizer('serialize-and-deserialize-binary-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf'), { trace } = site;
const inputs = someTrees(site, 297, { most: 8, value: pick => pick(0, 5) ? pick(0, 30) : pick(-99, 999) }).map(list => ({ list }));

pageTests(site, {
  inputs, want: ({ list }) => list, solutions: ['level', 'pre'], mistakes: { nulls: 120, digits: 170 }, counts: ['parts'],
  java: { answer: 'static String answer(String line) { Codec codec = new Codec(); return TreeNode.text(codec.deserialize(codec.serialize(TreeNode.make(line)))); }', more: TREE_NODE, line: ({ list }) => list.map(String).join() }
});

test('the text has a part for every node and for every missing child, and all of them are read again', () => {
  for (const { list } of inputs) for (const kind of ['level', 'pre']) {
    const run = trace(kind, { list }), nodes = list.filter(v => v !== null), last = run.steps.at(-1), about = `${kind} on ${list}`;
    assert.deepEqual([run.parts, last.written, last.read], [nodes.length * 2 + 1, nodes.length * 2 + 1, nodes.length * 2 + 1], about);
    assert.deepEqual(standing(run, last, 2).filter(part => part !== '#').map(Number).sort((a, b) => a - b), nodes.toSorted((a, b) => a - b), about);
    assert.deepEqual(standing(run, last, 1).map(Number), standing(run, last, 0), `both trees have the same numbers in the same rows, ${about}`);
  }
});
