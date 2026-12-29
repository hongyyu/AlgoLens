/* The input, the tabs and the numbers of Max Consecutive Ones III. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('max-consecutive-ones-iii', {
  opens: { boxes: { list: '[1,1,1,0,0,0,1,1,1,1,0]', k: '2' }, say: '0 joins, but only 2 zeros can be flipped. That is one too many.', line: 'if (nums[right] == 0) zeros++;', heading: 'longestOnes([1,1,1,0,0,0,1,1,1,1,0], 2)', meter: ['6 of 11', '5 numbers'] },
  tabs: { 'Count the zeros': '16 moves', 'Places of the zeros': '13 moves', 'One zero too few': 'Wrong', 'Flips the first ones': 'Wrong' },
  mistakes: { 'One zero too few': '0 joins. 2 zeros can be flipped, but this version stops at 2 already.', 'Flips the first ones': 'It flips the first 2 zeros, at the places 3 and 4. But another one would help more.' },
  ends: {
    'Count the zeros': 'Done. With 2 zeros flipped, 6 ones stand in a row.',
    'Places of the zeros': 'Done. With 2 zeros flipped, 6 ones stand in a row.',
    'One zero too few': 'Wrong answer: 5. With 2 zeros flipped, 6 ones stand in a row.',
    'Flips the first ones': 'Wrong answer: 5. With 2 zeros flipped, 6 ones stand in a row.'
  },
  typed: [[{ list: '[0,0,1,1,0,0,1,1,1,0,1,1,0,0]', k: '3' }, { list: '[0,0,1,1,0,0,1,1,1,0,1,1,0,0]', k: '3' }], [{ list: '1 0 1' }, { list: '[1,0,1]', k: '3' }]],
  refused: [
    ['list', '', 'Type 1 to 16 numbers. This list has 0.'],
    ['list', '1 2 0', '"2" won\'t work. Use only 0 and 1.'],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 9.']
  ],
  fills: {
    Random: () => true,
    'Mostly zeros': () => true,
    'Only one zero': ({ list }) => list.filter(v => !v).length === 1
  },
  size: ({ list }) => list.length,
  most: 16,
  longest: { list: [1, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1], k: 9 }
});

test('with zeros only, just the flipped ones count', async ({ page }) => {
  await type(page, { list: '0 0', k: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['3 moves', '3 moves', 'Wrong', 'Right by luck']);
  await tab(page, 'One zero too few').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 0. With 1 zero flipped, 1 one stands there.');
  await tab(page, 'Flips the first ones').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: these were good ones to flip. With 1 zero flipped, 1 one stands there.');
});
