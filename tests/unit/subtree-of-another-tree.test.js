/* Subtree of Another Tree without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { TREE_NODE } from './java.js';
import { pageTests } from './page.js';

const site = visualizer('subtree-of-another-tree', 'trace, listing, KINDS, layout, rng, LANE, anyTree, treeOf, treeList'), { trace, treeOf, treeList, rng, anyTree } = site;
// a tree and a part of it. In some, the tree has a node more, another number, or one that only ends like the first of the part
function pairs(seed, times) {
  const random = rng(seed), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), size = node => node ? 1 + size(node.left) + size(node.right) : 0;
  return Array.from({ length: times }, (_, i) => {
    const nodes = treeOf(anyTree(pick, 1 + i % 9, 4, i % 4 === 0, () => pick(1, i % 2 ? 3 : 9))), some = nodes.filter(node => size(node) <= 5), top = some[pick(0, some.length - 1)], sub = treeList(top);
    if (i % 5 === 1) top.val += 10;
    if (i % 5 === 2) { const end = [...nodes].reverse().find(node => node.deep < 3 && !node.left && !node.right); if (end) end.left = { val: pick(1, 9), left: null, right: null }; }
    if (i % 5 === 3) top.val += 1;
    return { list: treeList(nodes[0]), sub };
  }).filter(({ list }) => list.filter(v => v !== null).length <= 9);
}
const inputs = [{ list: [3, 4, 14, 1, 2, 1, 2, null, null, 0], sub: [4, 1, 2] }, { list: [3, 4, 5, 1, 2], sub: [4, 1, 2] }, { list: [3, 4, 5, 1, 2, null, null, null, null, 0], sub: [4, 1, 2] }, { list: [12], sub: [2] }, { list: [-4], sub: [4] }].concat(pairs(572, 260));

pageTests(site, {
  inputs, want: ({ list, sub }) => treeOf(list).some(node => JSON.stringify(treeList(node)) === JSON.stringify(sub)), solutions: ['each', 'text'], mistakes: { part: 20, digits: 20 }, nested: ['each', 'part'], counts: ['tried'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(";"); return String.valueOf(new Solution().isSubtree(TreeNode.make(part[0]), TreeNode.make(part[1]))); }', more: TREE_NODE, line: ({ list, sub }) => [list, sub].map(list => list.map(String).join()).join(';') }
});

test('the texts have every number and a # for every gap, and the smaller one lies under the place that is tried', () => {
  for (const { list, sub } of inputs) {
    const run = trace('text', { list, sub }), parts = node => node ? [node.val, ...parts(node.left), ...parts(node.right)] : ['#'], long = parts(treeOf(list)[0]).map(String), short = parts(treeOf(sub)[0]).map(String);
    assert.deepEqual([standing(run, run.steps[1], 2), standing(run, run.steps[2], 3)], [long, short]);
    for (const step of run.steps.slice(3, -1)) {
      const at = step.at.filter(place => !place.gone && place.sheet === 3).map(({ col }) => col), from = Math.min(...at), fits = short.findIndex((text, k) => long[from + k] !== text);
      if (/From this/.test(step.say)) assert.equal(/all \d+ parts/.test(step.say) ? -1 : +step.say.match(/(\d+) parts? fits?/)[1], fits, `${step.say} on ${JSON.stringify({ list, sub })}`);
    }
  }
});
