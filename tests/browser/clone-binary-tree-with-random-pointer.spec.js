/* The input, the tabs and the numbers of Clone Binary Tree With Random Pointer. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('clone-binary-tree-with-random-pointer', {
  opens: { boxes: { list: '[[3,4],[5,2],[4,0],[5,0],[6,1]]' }, say: 'The random pointer of 6 leads to 5, which has a copy already. So the copy leads to that.', line: 'copy.random = copyRandomBinaryTree(root.random);', heading: 'copyRandomBinaryTree([[3,4],[5,2],[4,0],[5,0],[6,1]])', meter: ['4 of 5', '2 pointers'] },
  tabs: { 'In one pass': '5 pointers', 'In two passes': '5 pointers', 'A second copy': 'Wrong', 'Found by number': 'Wrong' },
  mistakes: { 'A second copy': 'The random pointer of 5 leads to 3. This version makes one more copy beside the tree.', 'Found by number': 'The random pointer of 6 leads to 5. But the map has another node with that number.' },
  ends: {
    'In one pass': 'Done. The copy has 5 nodes and 5 random pointers, and none leads back to the old tree.',
    'In two passes': 'Done. The copy has 5 nodes and 5 random pointers, and none leads back to the old tree.',
    'A second copy': 'Wrong answer: 5 copies are not in the tree, but a random pointer leads there.',
    'Found by number': 'Wrong answer: the random pointer of 6 leads to another node with the same number.'
  },
  typed: [[{ list: '[1,null] null [4,3] [7,0]' }, { list: '[[1,null],null,[4,3],[7,0]]' }], [{ list: '[[5,0]]' }, { list: '[[5,0]]' }]],
  refused: [
    ['list', '', 'Type 1 to 9 numbers. This tree has 0.'],
    ['list', '1 2', '"1" won\'t work. Every node is a pair like [4,3] or [1,null], and a missing child is null.'],
    ['list', '[[1000,null]]', '"1000" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[[1,4]]', 'The random pointer of 1 leads to place 4, but there is no node.'],
    ['list', '[[1,null],null,null,[2,0]]', 'There is no number above 2. Only the children of numbers are in the list.']
  ],
  fills: {
    Random: ({ list }) => list.every(one => !one || one[1] === null || list[one[1]]),
    'All to the root': ({ list }) => list.every((one, i) => !one || one[1] === (i ? 0 : null)),
    'Equal numbers': ({ list }) => list.every(one => !one || one[0] <= 3)
  },
  size: ({ list }) => list.filter(one => one !== null).length,
  most: 9,
  longest: { list: [[985, 1], [684, null], [989, null], [993, 3], [998, 4]] }
});

test('without random pointers, there is nothing to get wrong', async ({ page }) => {
  await type(page, { list: '[[1,null],[2,null]]' });
  await expect(page.locator('#tabs small')).toHaveText(['0 pointers', '0 pointers', 'Right by luck', 'Right by luck']);
  await tab(page, 'In one pass').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The copy has 2 nodes and 0 random pointers, and none leads back to the old tree.');
  await tab(page, 'A second copy').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: there was no random pointer to copy. The copy has 2 nodes.');
  await tab(page, 'Found by number').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the map had the right copy for every number. The copy has 2 nodes.');
});
