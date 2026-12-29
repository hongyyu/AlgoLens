/* The input, the tabs and the numbers of Binary Tree Level Order Traversal. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

visualizer('binary-tree-level-order-traversal', {
  opens: { boxes: { list: '[3,9,20,4,null,15,7]' }, say: '20 leaves the queue and joins its list. Its children 15 and 7 join the queue.', line: 'level.add(node.val);', heading: 'levelOrder([3,9,20,4,null,15,7])', meter: ['3 of 6', '2 lists'] },
  tabs: { 'With a queue': '3 levels', 'With recursion': '3 levels', 'Size not kept': 'Wrong', 'Missing ones too': 'Error' },
  mistakes: { 'Size not kept': '9 joins this list too, because the queue had 2 nodes when i was 1. But it is a level lower.', 'Missing ones too': '9 joins its list. Its right child is missing, but null joins the queue.' },
  ends: {
    'With a queue': 'Done. The tree has 3 levels, so there are 3 lists.',
    'With recursion': 'Done. The tree has 3 levels, so there are 3 lists.',
    'Size not kept': 'Wrong answer: 4 lists, but the tree has 3 levels.',
    'Missing ones too': 'null leaves the queue. It has no value, so Java stops with an error.'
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
  longest: { list: [606, 970, 996, -91, -97, null, null, null, null, null, 928] }
});

test('with just the root, there is nothing for the size to go wrong with', async ({ page }) => {
  await type(page, { list: '[7]' });
  await expect(page.locator('#tabs small')).toHaveText(['1 level', '1 level', 'Right by luck', 'Error']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree has 1 level, so there is 1 list.');
  await tab(page, 'Size not kept').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the size was the same in the end. The tree has 1 level, so there is 1 list.');
  await tab(page, 'Missing ones too').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('null leaves the queue. It has no value, so Java stops with an error.');
});
