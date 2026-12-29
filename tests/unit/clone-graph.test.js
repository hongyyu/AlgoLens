/* Clone Graph without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { GRAPH_NODE } from './java.js';
import { pageTests, someLinks } from './page.js';

const site = visualizer('clone-graph', 'trace, listing, KINDS, layout, rng, LANE, anyLinks, besideOf'), { trace, besideOf } = site;
const inputs = [[[2, 4], [1, 3], [2, 4], [1, 3]], [[]], [[2], [1]], [[2, 3, 4, 5, 6, 7, 8], [1], [1], [1], [1], [1], [1], [1]]].concat(someLinks(site, 133, { joined: true }).map(([n, links]) => besideOf(n, links).map(row => row.map(i => i + 1)))).map(list => ({ list }));
// the same graph, seen from node 1, with no old node in it
function copied({ list }) {
  const nodes = [1];
  for (const v of nodes) for (const next of list[v - 1]) if (!nodes.includes(next)) nodes.push(next);
  return nodes.map(v => [v, 0, list[v - 1].map(next => nodes.indexOf(next))]);
}

pageTests(site, {
  inputs, want: copied, solutions: ['queue', 'deep'], mistakes: { twice: 170, shallow: 170 }, nested: ['deep'], counts: ['made'],
  java: { answer: 'static String answer(String line) { List<Node> nodes = Node.make(line); return Node.seen(new Solution().cloneGraph(nodes.get(0)), nodes); }', more: GRAPH_NODE, line: ({ list }) => list.map(String).join(';') }
});

test('in the end the copy has every link once in both ways, and none that leads back', () => {
  for (const { list } of inputs) for (const kind of ['queue', 'deep']) {
    const { steps, blocks } = trace(kind, { list }), { at, edges } = steps.at(-1), about = `${kind} on ${JSON.stringify(list)}`, val = id => blocks[id].marks[0];
    const links = edges.filter(([,,, head]) => head).map(([a, b]) => { assert.deepEqual([at[a].sheet, at[b].sheet], [1, 1], about); return `${val(a)} ${val(b)}`; });
    assert.deepEqual(links.sort(), list.flatMap((row, i) => row.map(v => `${i + 1} ${v}`)).sort(), about);
  }
});
