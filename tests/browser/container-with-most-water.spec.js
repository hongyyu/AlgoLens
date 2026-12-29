/* The input, the tabs and the numbers of Container With Most Water. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('container-with-most-water', {
  opens: { boxes: { list: '[1,8,6,2,5,4,8,3,7]' }, say: '8 and 3 hold 6 × 3 = 18. The right one is lower, so right goes on.', line: 'else right--;', heading: 'maxArea([1,8,6,2,5,4,8,3,7])', meter: ['3 of 8', '49'] },
  tabs: { 'From both ends': '8 looks', 'Every pair': '36 looks', 'Moves the higher one': 'Wrong', 'One too wide': 'Wrong' },
  mistakes: { 'Moves the higher one': '1 and 7 hold 8 × 1 = 8. This version moves 7, but the best two need it.', 'One too wide': '1 and 7 are 8 apart, but this version counts 9: 9 × 1 = 9, the most so far.' },
  ends: {
    'From both ends': 'Done. 8 and 7 hold 7 × 7 = 49, and no two hold more.',
    'Every pair': 'Done. 8 and 7 hold 7 × 7 = 49, and no two hold more.',
    'Moves the higher one': 'Wrong answer: 8. 8 and 7 hold 7 × 7 = 49, which is more.',
    'One too wide': 'Wrong answer: 56. 8 and 7 hold 7 × 7 = 49.'
  },
  typed: [[{ list: '[1,1]' }, { list: '[1,1]' }], [{ list: '4 3 2 1 4' }, { list: '[4,3,2,1,4]' }]],
  refused: [
    ['list', '5', 'Type 2 to 10 numbers. This list has 1.'],
    ['list', '1 -2', '"-2" won\'t work. Use whole numbers from 0 to 99.'],
    ['list', '1 2 3 4 5 6 7 8 9 1 2', 'Type 2 to 10 numbers. This list has 11.']
  ],
  fills: {
    Random: ({ list }) => list.every(v => v >= 1 && v <= 20),
    'A hill': ({ list }, n) => list.every((v, i) => !i || i < n / 2 === v > list[i - 1] || n % 2 === 0 && i === n / 2),
    'All the same': ({ list }) => new Set(list).size === 1
  },
  least: 2, most: 10,
  longest: { list: [94, 90, 97, 94, 94, 91, 92, 95] }
});

test('a line of height 0 holds no water', async ({ page }) => {
  await type(page, { list: '0 5 0' });
  await expect(page.locator('#tabs small')).toHaveText(['2 looks', '3 looks', 'Right by luck', 'Right by luck']);
  await tab(page, 'From both ends').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. 0 and 5 hold 1 × 0 = 0, and no two hold more.');
  await tab(page, 'One too wide').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no two of these lines hold any water.');
});
