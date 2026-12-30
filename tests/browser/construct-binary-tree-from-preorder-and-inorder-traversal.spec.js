/* The input, the tabs and the numbers of Construct Binary Tree from Preorder and Inorder Traversal. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// whether some tree has these two rows
const fits = (pre, mid) => { if (!pre.length) return !mid.length; const k = mid.indexOf(pre[0]); return k >= 0 && fits(pre.slice(1, k + 1), mid.slice(0, k)) && fits(pre.slice(k + 1), mid.slice(k + 1)); };

visualizer('construct-binary-tree-from-preorder-and-inorder-traversal', {
  opens: { boxes: { pre: '[3,9,4,20,15,8,7]', mid: '[4,9,3,15,8,20,7]' }, say: '20 is the root here. In inorder, 2 numbers are on its left, and 1 on its right.', line: 'int left = mid - low;', heading: 'buildTree([3,9,4,20,15,8,7], [4,9,3,15,8,20,7])', meter: ['4 of 7', '3 levels'] },
  tabs: { 'Split at the root': '7 nodes', 'With a stack': '7 nodes', 'Wrong left side': 'Error', 'Right side first': 'Error' },
  mistakes: { 'Wrong left side': 'One number is still missing here. But preorder ends before place 8.', 'Right side first': 'Next in preorder is 9. But that is from the left side, and the left side comes first.' },
  ends: {
    'Split at the root': 'Done. Both rows are the rows of this tree.',
    'With a stack': 'Done. Both rows are the rows of this tree.',
    'Wrong left side': 'There is no place 8 in preorder, so Java stops with an error.',
    'Right side first': 'There is no place 7 in preorder, so Java stops with an error.'
  },
  typed: [[{ pre: '1 2 3' }, { pre: '[1,2,3]', mid: '[2,1,3]' }], [{ mid: '3,2,1' }, { pre: '[1,2,3]', mid: '[3,2,1]' }]],
  refused: [
    ['pre', '', 'Type 1 to 13 numbers. This list has 0.'],
    ['mid', '1 x', '"x" won\'t work. Use whole numbers from -99 to 999.'],
    ['pre', '1 1', 'Every node needs a number of its own, but 1 comes twice.'],
    ['mid', '[7,9,4,3,15,8,20]', 'No tree has these two rows. In inorder, the left side of a node comes before it, and in preorder after it.'],
    ['pre', '[4,9,3,15,8,20,7]', 'This tree has 7 levels. Up to 6 fit here.']
  ],
  fills: {
    Random: ({ pre, mid }) => fits(pre, mid),
    'Full levels': ({ pre, mid }) => fits(pre, mid),
    'Tall and thin': ({ pre, mid }) => fits(pre, mid)
  },
  size: ({ pre }) => pre.length,
  most: 13,
  longest: { pre: [985, -87, 998, 305, 987, 684, 995, 426, 993, 980], mid: [684, 987, 995, 305, 993, 426, 980, 998, -87, 985] }
});

test('with one node below the other, nothing can go wrong', async ({ page }) => {
  await type(page, { pre: '1 2', mid: '2 1' });
  await expect(page.locator('#tabs small')).toHaveText(['2 nodes', '2 nodes', 'Right by luck', 'Right by luck']);
  await tab(page, 'Split at the root').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Both rows are the rows of this tree.');
  await tab(page, 'Wrong left side').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing came in front of a right side. Both rows are the rows of this tree.');
  await tab(page, 'Right side first').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no node has two sides. Both rows are the rows of this tree.');
});
