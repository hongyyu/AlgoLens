/* The input, the tabs and the numbers of Number of Connected Components in an Undirected Graph. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// whether all nodes from 0 to n - 1 hang together
const linked = (n, links) => { const seen = [0]; for (const a of seen) for (const [x, y] of links) for (const b of x === a ? [y] : y === a ? [x] : []) if (!seen.includes(b)) seen.push(b); return seen.length === n; };

visualizer('number-of-connected-components-in-an-undirected-graph', {
  opens: { boxes: { n: '7', links: '[[0,1],[1,2],[2,0],[4,3],[4,5]]' }, say: '3 leaves the queue. 4 is linked to it and joins.', line: 'queue.add(next);', heading: 'countComponents(7, [[0,1],[1,2],[2,0],[4,3],[4,5]])', meter: ['4 of 7', '2 components'] },
  tabs: { 'With a queue': '3 components', 'Union find': '3 components', 'Links go one way': 'Wrong', 'Every link joins': 'Wrong' },
  mistakes: { 'Links go one way': '4 counts as a new component. But it hangs together with 3, which was seen already.', 'Every link joins': '2 and 0 hang together already. This link joins nothing, but it is counted as well.' },
  ends: {
    'With a queue': 'Done. There are 3 connected components.',
    'Union find': 'Done. There are 3 connected components.',
    'Links go one way': 'Wrong answer: 4 components. But there are 3.',
    'Every link joins': 'Wrong answer: 2 components. But there are 3.'
  },
  typed: [[{ n: '5', links: '0 1; 1 2; 3 4' }, { n: '5', links: '[[0,1],[1,2],[3,4]]' }], [{ links: '[[0,1],[1,0],[2,2]]' }, { n: '5', links: '[[0,1]]' }]],
  refused: [
    ['n', '0', '"0" won\'t work. Use a whole number from 1 to 10.'],
    ['n', '3', 'There is no node 5. With 3 nodes, they go from 0 to 2.'],
    ['links', '[[0,1,2]]', 'Every link needs two numbers, like [0,1].'],
    ['links', '[[0,7]]', 'There is no node 7. With 7 nodes, they go from 0 to 6.'],
    ['links', '[[0,10]]', '"10" won\'t work. Use whole numbers from 0 to 9.']
  ],
  fills: {
    Random: ({ n, links }) => links.flat().every(v => v < n),
    'One component': ({ n, links }) => linked(n, links),
    'In twos': ({ n, links }) => links.length === n >> 1 && new Set(links.flat()).size === links.length * 2
  },
  size: ({ n }) => n,
  most: 10,
  longest: { n: 10, links: [] }
});

test('without any links, every node is a component', async ({ page }) => {
  await type(page, { links: '[]' });
  await expect(page.locator('#tabs small')).toHaveText(['7 components', '7 components', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. There are 7 connected components.');
  await tab(page, 'Links go one way').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no way back was needed. There are 7 connected components.');
  await tab(page, 'Every link joins').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: every link did join two components. There are 7 connected components.');
});
