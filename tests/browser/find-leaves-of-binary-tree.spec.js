/* The input, the tabs and the numbers of Find Leaves of Binary Tree. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers every level of such a tree has
const levels = list => { const deep = [0], sizes = [1]; for (let i = 1; i < list.length; i++) if (list[i] !== null) { const d = deep[i - 1 >> 1] + 1; deep.push(d); sizes[d] = (sizes[d] || 0) + 1; } return sizes; };

visualizer('find-leaves-of-binary-tree', {
  opens: { boxes: { list: '[1,2,3,4,5,null,null,6]' }, say: '3 is picked. 1 still has another child.', line: 'round.add(node.val);', heading: 'findLeaves([1,2,3,4,5,null,null,6])', meter: ['3 of 6', '1 round'] },
  tabs: { 'A queue of leaves': '4 rounds', 'By their height': '4 rounds', 'By their level': 'Wrong', 'The shorter side': 'Wrong' },
  mistakes: { 'By their level': '3 is a leaf already. But this version picks it in round 2, because it is on level 1.', 'The shorter side': 'The heights below 4 are 0 and -1. With the smaller one, it gets the height 0 instead of 1.' },
  ends: {
    'A queue of leaves': 'Done. The tree is gone after 4 rounds.',
    'By their height': 'Done. The tree is gone after 4 rounds.',
    'By their level': 'Wrong answer: 5 is in round 1, but it is a leaf right at the start.',
    'The shorter side': 'Wrong answer: 4 is in round 0, but it only becomes a leaf in round 1.'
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

test('a tree that is only a leaf is gone after one round', async ({ page }) => {
  await type(page, { list: '[7]' });
  await expect(page.locator('#tabs small')).toHaveText(['1 round', '1 round', 'Right by luck', 'Right by luck']);
  await tab(page, 'A queue of leaves').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The tree is gone after 1 round.');
  await tab(page, 'By their level').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: all leaves were on the lowest level. The tree is gone after 1 round.');
  await tab(page, 'The shorter side').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no node had one side taller than the other. The tree is gone after 1 round.');
});
