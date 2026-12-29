/* The input, the tabs and the numbers of Binary Tree Zigzag Level Order Traversal. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

visualizer('binary-tree-zigzag-level-order-traversal', {
  opens: { boxes: { list: '[3,9,20,4,null,15,7]' }, say: '20 joins the front of its list. Its children 15 and 7 join the queue.', line: 'else level.addFirst(node.val);', heading: 'zigzagLevelOrder([3,9,20,4,null,15,7])', meter: ['3 of 6', '2 lists'] },
  tabs: { 'Add to the front': '3 levels', 'Two stacks': '3 levels', 'Turns the children': 'Wrong', 'Starts the wrong way': 'Wrong' },
  mistakes: { 'Turns the children': '15 is next in the queue. But from left to right, 4 would be the first one.', 'Starts the wrong way': 'Level 1 goes from left to right in this version. But it has to go from right to left.' },
  ends: {
    'Add to the front': 'Done. Every second level goes from right to left.',
    'Two stacks': 'Done. Every second level goes from right to left.',
    'Turns the children': 'Wrong answer: level 2 has to go from left to right.',
    'Starts the wrong way': 'Wrong answer: level 1 has to go from right to left.'
  },
  typed: [[{ list: '3 9 20 null null 15 7' }, { list: '[3,9,20,null,null,15,7]' }], [{ list: '[5,null,-1,null]' }, { list: '[5,null,-1]' }]],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This tree has 0.'],
    ['list', '[1,x]', '"x" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1000]', '"1000" won\'t work. Use whole numbers from -99 to 999, and null for a missing child.'],
    ['list', '[1,null,null,2]', 'There is no number above 2. Only the children of numbers are in the list.'],
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16', 'Type 1 to 15 numbers. This tree has 16.'],
    ['list', '1 null 2 null 3 null 4 null 5 null 6', 'This tree has 6 levels. Up to 5 fit here.']
  ],
  fills: {
    Random: ({ list }) => levels(list).length <= 5,
    'Full levels': ({ list }) => !list.includes(null),
    'Tall and thin': ({ list }, n) => levels(list).length === Math.min(5, n)
  },
  size: ({ list }) => list.filter(v => v !== null).length,
  most: 15,
  longest: { list: [-97, 7, null, 988, 987, 981, 991, null, 9, 990, 981, 2, 4] }
});

test('with one node on every level, there is nothing to turn around', async ({ page }) => {
  await type(page, { list: '[1,null,2,null,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['3 levels', '3 levels', 'Right by luck', 'Right by luck']);
  await tab(page, 'Add to the front').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Every second level goes from right to left.');
  await tab(page, 'Turns the children').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the wrong order makes no difference here.');
  await tab(page, 'Starts the wrong way').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the wrong order makes no difference here.');
});
