/* The input, the tabs and the numbers of Minimum Height Trees. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// whether all nodes from 0 to n - 1 hang together
const linked = (n, links) => { const seen = [0]; for (const a of seen) for (const [x, y] of links) for (const b of x === a ? [y] : y === a ? [x] : []) if (!seen.includes(b)) seen.push(b); return seen.length === n; };
const most = (n, links) => Array.from({ length: n }, (_, i) => links.flat().filter(v => v === i).length);

visualizer('minimum-height-trees', {
  opens: { boxes: { n: '8', links: '[[3,0],[3,1],[3,2],[3,4],[4,5],[5,6],[6,7]]' }, say: 'The leaves 0 1 2 7 are taken away. Now 3 and 6 are leaves, with just one link left.', line: 'if (beside.get(node).size() == 1) next.add(node);', heading: 'findMinHeightTrees(8, [[3,0],[3,1],[3,2],[3,4],[4,5],[5,6],[6,7]])', meter: ['4 of 8', '4 nodes'] },
  tabs: { 'Take leaves away': 'Roots 4 5', 'The longest path': 'Roots 4 5', 'Always one root': 'Wrong', 'Most neighbors': 'Wrong' },
  mistakes: { 'Always one root': 'The longest path has 6 nodes, so two are in the middle. But this version leaves 4 out.', 'Most neighbors': '3 has the most links, 4. But its farthest node is 4 links away, and that of 4 only 3.' },
  ends: {
    'Take leaves away': 'Done. With 4 or 5 as the root, the tree is 3 links high, and higher with any other.',
    'The longest path': 'Done. With 4 or 5 as the root, the tree is 3 links high, and higher with any other.',
    'Always one root': 'Wrong answer: 4 is missing. With it as the root, the tree is 3 links high as well.',
    'Most neighbors': 'Wrong answer: with 3 as the root, the tree is 4 links high. With 4 or 5, it is only 3.'
  },
  typed: [[{ n: '4', links: '1 0; 1 2; 1 3' }, { n: '4', links: '[[1,0],[1,2],[1,3]]' }], [{ n: '4', links: '[[0,1],[1,2],[2,3],[1,0]]' }, { n: '4', links: '[[0,1],[1,2],[2,3]]' }]],
  refused: [
    ['n', '13', '"13" won\'t work. Use a whole number from 1 to 12.'],
    ['n', '9', 'A tree with 9 nodes has 8 links. This has 7.'],
    ['links', '[[0,1]]', 'A tree with 8 nodes has 7 links. This has 1.'],
    ['links', '[[0,1],[1,2],[2,0],[3,4],[4,5],[5,6],[6,7]]', 'This is no tree, because no path leads from node 0 to node 3.'],
    ['links', '[[0,8]]', 'There is no node 8. With 8 nodes, they go from 0 to 7.']
  ],
  fills: {
    Random: ({ n, links }) => links.length === n - 1 && linked(n, links),
    'In a line': ({ n, links }) => linked(n, links) && Math.max(0, ...most(n, links)) <= 2,
    Broom: ({ n, links }) => linked(n, links) && Math.max(0, ...most(n, links)) >= Math.min(n - 1, n >> 1)
  },
  size: ({ n }) => n,
  most: 12,
  longest: { n: 12, links: [[2, 9], [2, 6], [9, 4], [6, 10], [6, 3], [10, 0], [3, 7], [6, 8], [6, 11], [3, 1], [8, 5]] }
});

test('in a star, the middle has the most links as well', async ({ page }) => {
  await type(page, { links: '[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7]]' });
  await expect(page.locator('#tabs small')).toHaveText(['Root 0', 'Root 0', 'Right by luck', 'Right by luck']);
  await tab(page, 'Take leaves away').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. With 0 as the root, the tree is 1 link high, and higher with any other.');
  await tab(page, 'Always one root').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the longest path has just one node in the middle.');
  await tab(page, 'Most neighbors').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: this time, the nodes with the most links are in the middle.');
});
