/* The input, the tabs and the numbers of Delete Nodes And Return Forest. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the nodes of a tree that LeetCode writes as this list
const nodesOf = list => { const nodes = []; list.forEach((val, i) => { if (val === null) return; const up = i ? nodes[i - 1 >> 1] : null, node = { val, up, deep: up ? up.deep + 1 : 0 }; if (up) up[i % 2 ? 'left' : 'right'] = node; nodes.push(node); }); return nodes; };

visualizer('delete-nodes-and-return-forest', {
  opens: { boxes: { list: '[1,2,3,4,5,6,7,null,null,null,null,8,9]', gone: '[3,6]' }, say: '8 stays, and nothing is above it any more. So it is the root of a tree.', line: 'if (top && !cut) forest.add(node);', heading: 'delNodes(…, [3,6])', meter: ['3 of 9', '2 trees'] },
  tabs: { 'With recursion': '4 trees', 'With a queue': '4 trees', 'Link not cut': 'Wrong', 'Added too early': 'Wrong' },
  mistakes: { 'Link not cut': '6 is not taken out here, so 3 still leads to it.', 'Added too early': '3 has to go, so 6 and 7 become roots. But 6 has to go too.' },
  ends: { 'With recursion': 'Done. 4 trees are left.', 'With a queue': 'Done. 4 trees are left.', 'Link not cut': 'Wrong answer: 3 and 6 are still there, but have to go.', 'Added too early': 'Wrong answer: 6 is still there, but has to go.' },
  typed: [[{ list: '1 2 3 4 5 6 7', gone: '3 5' }, { list: '[1,2,3,4,5,6,7]', gone: '[3,5]' }], [{ gone: '[9]' }, { list: '[1,2,3,4,5,6,7]', gone: '[9]' }]],
  refused: [
    ['list', '[3,5,3]', 'Every node needs a number of its own, but 3 comes twice.'],
    ['gone', '', 'Type 1 to 6 numbers. This list has 0.'],
    ['gone', '1 2 3 4 5 6 7', 'Type 1 to 6 numbers. This list has 7.'],
    ['gone', 'x', '"x" won\'t work. Use whole numbers from -99 to 999.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.']
  ],
  fills: {
    Random: ({ list, gone }) => gone.every(v => list.includes(v)),
    'One below the other': ({ list, gone }) => gone.length < 2 || nodesOf(list).some(({ val, up }) => up && gone.includes(val) && gone.includes(up.val)),
    'With the root': ({ list, gone }) => gone.includes(list[0])
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [-97, null, 95, 988, 155, 148, 281, null, 925, null, null, null, null, null, -88], gone: [148, -97, 155, -88, 925, 988] }
});

test('if only the root goes, its two sides are left', async ({ page }) => {
  await type(page, { gone: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['2 trees', '2 trees', 'Right by luck', 'Right by luck']);
  await tab(page, 'With recursion').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 2 trees are left.');
  await tab(page, 'Link not cut').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no node that stays led to one that had to go. 2 trees are left.');
  await tab(page, 'Added too early').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing below a deleted node had to go as well. 2 trees are left.');
});
