/* The input, the tabs and the numbers of Convert Sorted Array to Binary Search Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const up = list => list.every((v, i) => !i || v > list[i - 1]);

visualizer('convert-sorted-array-to-binary-search-tree', {
  opens: { boxes: { list: '[-10,-3,0,5,9,12,20]' }, say: 'Only 0 is left here. It goes on the right of -3.', line: 'TreeNode node = new TreeNode(nums[mid]);', heading: 'sortedArrayToBST([-10, -3, 0, 5, 9, 12, 20])', meter: ['4 of 7', '3 levels'] },
  tabs: { 'Middle first': '3 levels', 'From left to right': '3 levels', 'First one on top': 'Wrong', 'Single ones lost': 'Wrong' },
  mistakes: { 'First one on top': 'This version takes the first one, -10. So all 6 others have to go to its right.', 'Single ones lost': 'Only -10 is left here. But this version returns null, so it gets lost.' },
  ends: {
    'Middle first': 'Done. The tree has 3 levels, and both sides of every node are about equally high.',
    'From left to right': 'Done. The tree has 3 levels, and both sides of every node are about equally high.',
    'First one on top': 'Wrong answer: the tree has 7 levels, but 3 are enough.',
    'Single ones lost': 'Wrong answer: 4 numbers are not in the tree.'
  },
  typed: [[{ list: '3 1 2' }, { list: '[1,2,3]' }], [{ list: '[-7]' }, { list: '[-7]' }]],
  refused: [
    ['list', '', 'Type 1 to 11 numbers. This list has 0.'],
    ['list', '1 x', '"x" won\'t work. Use whole numbers from -99 to 999.'],
    ['list', '1 3 3', 'Every number can only come once, but 3 comes twice.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12', 'Type 1 to 11 numbers. This list has 12.']
  ],
  fills: {
    Random: ({ list }) => up(list),
    '1, 2, 3': ({ list }) => list.every((v, i) => v === i + 1),
    'Below 0': ({ list }) => up(list) && list.every(v => v < 0)
  },
  size: ({ list }) => list.length,
  most: 11,
  longest: { list: [-17, 78, 190, 402, 429, 435, 508, 739] }
});

test('two numbers can stand below each other, but one of them gets lost', async ({ page }) => {
  await type(page, { list: '[1,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['2 levels', '2 levels', 'Right by luck', 'Wrong']);
  await tab(page, 'Middle first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree has 2 levels, and both sides of every node are about equally high.');
  await tab(page, 'First one on top').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: with only two numbers, every search tree is low enough.');
  await tab(page, 'Single ones lost').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 1 number is not in the tree.');
});
