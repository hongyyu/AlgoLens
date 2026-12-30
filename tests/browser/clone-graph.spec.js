/* The input, the tabs and the numbers of Clone Graph. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// whether all nodes from 0 to n - 1 hang together
const linked = (n, links) => { const seen = [0]; for (const a of seen) for (const [x, y] of links) for (const b of x === a ? [y] : y === a ? [x] : []) if (!seen.includes(b)) seen.push(b); return seen.length === n; };
const fits = list => list.every((row, i) => row.every(v => v !== i + 1 && list[v - 1].includes(i + 1))) && linked(list.length, list.flatMap((row, i) => row.map(v => [i, v - 1])));

visualizer('clone-graph', {
  opens: { boxes: { list: '[[2,4],[1,3],[2,4],[1,3]]' }, say: '2 leaves the queue. 3 gets a copy and joins it. The copy of 2 gets its 2 links.', line: 'copies.get(old).neighbors.add(copies.get(next));', heading: 'cloneGraph([[2,4],[1,3],[2,4],[1,3]])', meter: ['4 of 4', '4 links'] },
  tabs: { 'With a queue': '4 new nodes', 'With recursion': '4 new nodes', 'A second copy': 'Wrong', 'Old neighbors kept': 'Wrong' },
  mistakes: { 'A second copy': 'The copy of 1 gets links to second copies of 2 and 4, and not to those in the map.', 'Old neighbors kept': 'The copy gets the list of neighbors, but those are still the old nodes: 2 and 4.' },
  ends: {
    'With a queue': 'Done. The copy has 4 new nodes and 4 links, and nothing leads back to the old graph.',
    'With recursion': 'Done. The copy has 4 new nodes and 4 links, and nothing leads back to the old graph.',
    'A second copy': 'Wrong answer: the second copies have no neighbors, so this is not the same graph.',
    'Old neighbors kept': 'Wrong answer: the links of the copy still lead to the old nodes.'
  },
  typed: [[{ list: '2 3; 1; 1' }, { list: '[[2,3],[1],[1]]' }], [{ list: '[[2],[],[2]]' }, { list: '[[2],[1,3],[2]]' }]],
  refused: [
    ['list', '[]', 'Type 1 to 8 lists, like [[1,4],[2]]. This has 0.'],
    ['list', '[[9]]', '"9" won\'t work. Use whole numbers from 1 to 8.'],
    ['list', '[[2]]', 'There is no node 2. This list has the neighbors of 1 node.'],
    ['list', '[[2],[1],[]]', 'No path leads from node 1 to node 3. All nodes have to be linked together.']
  ],
  fills: {
    Random: ({ list }) => fits(list),
    Ring: ({ list }, n) => fits(list) && list.every(row => row.length === Math.min(2, n - 1)),
    Star: ({ list }, n) => fits(list) && list[0].length === n - 1 && list.slice(1).every(row => row.length === 1)
  },
  size: ({ list }) => list.length,
  most: 8,
  longest: { list: [[2], [7, 4, 3, 6, 1], [6, 5, 2], [8, 2, 7, 5], [3, 4], [3, 2], [2, 4], [4]] }
});

test('a single node hides both mistakes', async ({ page }) => {
  await type(page, { list: '[[]]' });
  await expect(page.locator('#tabs small')).toHaveText(['1 new node', '1 new node', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The copy has 1 new node, and nothing leads back to the old graph.');
  await tab(page, 'A second copy').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: a single node has no neighbors that could go wrong.');
  await tab(page, 'Old neighbors kept').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: a single node has no neighbors that could go wrong.');
});
