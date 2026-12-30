/* The input, the tabs and the numbers of Invert Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

visualizer('invert-binary-tree', {
  opens: { boxes: { list: '[4,2,7,1,3,6,9]' }, say: 'The sides of 7 change places: 9 goes to the left, and 6 to the right.', line: 'root.right = left;', heading: 'invertTree([4,2,7,1,3,6,9])', meter: ['2 of 7', '2 times'] },
  tabs: { 'With recursion': '3 swaps', 'With a queue': '3 swaps', 'Left side lost': 'Wrong', 'Only the numbers': 'Wrong' },
  mistakes: { 'Left side lost': '2 is lost. 4 has 7 on the left now, and so it gets 7 on the right too.', 'Only the numbers': '7 and 2 change places, but what is below them does not go with them.' },
  ends: {
    'With recursion': 'Done. Every left side is a right side now.',
    'With a queue': 'Done. Every left side is a right side now.',
    'Left side lost': 'Wrong answer: 4 nodes are lost, and the two sides of a node are always the same now.',
    'Only the numbers': 'Wrong answer: only the numbers changed places, but the tree has the same shape as before.'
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
  longest: { list: [-97, 7, null, 988, 2, 987, 9, null, 4, 991, 981, 990, 981] }
});

test('with nothing below the two numbers, swapping only them is enough', async ({ page }) => {
  await type(page, { list: '[2,1,3]' });
  await expect(page.locator('#tabs small')).toHaveText(['1 swap', '1 swap', 'Wrong', 'Right by luck']);
  await tab(page, 'With recursion').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Every left side is a right side now.');
  await tab(page, 'Left side lost').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 1 node is lost, and the two sides of a node are always the same now.');
  await tab(page, 'Only the numbers').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing was below the two numbers. Every left side is a right side now.');
});
