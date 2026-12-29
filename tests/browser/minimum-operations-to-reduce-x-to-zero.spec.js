/* The input, the tabs and the numbers of Minimum Operations to Reduce X to Zero. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('minimum-operations-to-reduce-x-to-zero', {
  opens: { boxes: { list: '[3,2,20,1,1,3]', x: '10' }, say: '3 and 2 leave on the left, and 20 is left: one number can stay, the most so far.', line: 'while (left <= right && sum > goal) sum -= nums[left++];', heading: 'minOperations([3,2,20,1,1,3], 10)', meter: ['3 of 6', '5 numbers'] },
  tabs: { 'Keep the middle': '9 moves', 'Take and give back': '10 moves', 'Takes the larger one': 'Wrong', 'Empty not allowed': 'Right by luck' },
  mistakes: { 'Takes the larger one': '20 is larger than 1, so this version takes it. But the best way does not use it.' },
  ends: {
    'Keep the middle': 'Done. 2 numbers on the left and 3 on the right make 10.',
    'Take and give back': 'Done. 2 numbers on the left and 3 on the right make 10.',
    'Takes the larger one': 'Wrong answer: -1. 2 numbers on the left and 3 on the right make 10.',
    'Empty not allowed': 'Right by luck: something can stay. 2 numbers on the left and 3 on the right make 10.'
  },
  typed: [[{ list: '[1,1,4,2,3]', x: '5' }, { list: '[1,1,4,2,3]', x: '5' }], [{ list: '5 6 7 8 9', x: '4' }, { list: '[5,6,7,8,9]', x: '4' }]],
  refused: [
    ['list', '', 'Type 1 to 12 numbers. This list has 0.'],
    ['list', '0 1', '"0" won\'t work. Use whole numbers from 1 to 999.'],
    ['x', '0', '"0" won\'t work. Use a whole number from 1 to 9999.']
  ],
  fills: {
    Random: ({ list, x }) => list.some((_, l) => list.some((_, r) => l + r <= list.length && [...list.slice(0, l), ...list.slice(list.length - r)].reduce((a, b) => a + b, 0) === x)) || list.reduce((a, b) => a + b) === x,
    'All of them': ({ list, x }) => list.reduce((a, b) => a + b) === x,
    'No way': ({ list, x }) => x % 2 === 1 && list.every(v => v % 2 === 0)
  },
  size: ({ list }) => list.length,
  most: 12,
  longest: { list: [928, 959, 997, 923, 994, 943, 987, 985, 968, 961, 925], x: 8653 }
});

test('if all numbers are taken, nothing stays in the middle, which is an answer too', async ({ page }) => {
  await type(page, { list: '1 1 3 5', x: '10' });
  await expect(page.locator('#tabs small')).toHaveText(['8 moves', '12 moves', 'Right by luck', 'Wrong']);
  await tab(page, 'Keep the middle').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. All 4 numbers together make 10.');
  await tab(page, 'Empty not allowed').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: -1. All 4 numbers together make 10.');
});
