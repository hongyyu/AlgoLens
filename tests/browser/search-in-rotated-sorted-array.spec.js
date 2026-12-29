/* The input, the tabs and the numbers of Search in Rotated Sorted Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('search-in-rotated-sorted-array', {
  opens: { boxes: { list: '[10,12,13,0,1,3,5,6,8]', target: '0' }, say: '10 is larger than 1, so the turn is on the left. The right half is sorted.', line: 'if (nums[low] <= nums[mid]) {', heading: 'search([10,12,13,0,1,3,5,6,8], 0)', meter: ['1 of 4', '9 places'] },
  tabs: { 'One search': '4 rounds', 'Find the start first': '6 rounds', 'As if sorted': 'Wrong', 'Equal forgotten': 'Wrong' },
  mistakes: { 'As if sorted': '12 is larger than 0, so high goes to 0. But 0 stands at place 3.', 'Equal forgotten': '0 is not between 13 and 0, so high goes to 1. But 0 stands at place 3.' },
  ends: { 'One search': 'Done. 0 stands at place 3, and it took 4 rounds to find it.', 'Find the start first': 'Done. 0 stands at place 3, and it took 6 rounds to find it.', 'As if sorted': 'Wrong answer: -1. But 0 stands at place 3.', 'Equal forgotten': 'Wrong answer: -1. But 0 stands at place 3.' },
  typed: [[{ list: '[4,5,6,7,0,1,2]', target: '0' }, { list: '[4,5,6,7,0,1,2]', target: '0' }], [{ list: '3 1', target: '1' }, { list: '[3,1]', target: '1' }]],
  refused: [
    ['list', '', 'Type 1 to 14 numbers. This list has 0.'], ['list', '1 1', '1 is there twice. Use every number once.'], ['list', '3 1 2 0', 'This is no rotated list. It can go down in one place only, like [4,5,1,2].'],
    ['target', '1000', '"1000" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list, target }) => list.includes(target),
    'Not rotated': ({ list, target }) => list.includes(target) && list.every((v, i) => !i || list[i - 1] < v),
    'Not there': ({ list, target }) => !list.includes(target)
  },
  most: 14,
  longest: { list: [992, 994, 996, 998, 999, -99, -98, -97, -96, -95, -94, -93, -92, -91], target: -92 }
});

test('without a turn, looking for it as if it were sorted is right', async ({ page }) => {
  await type(page, { list: '1 2 4 7 9', target: '7' });
  await expect(tab(page, 'As if sorted').locator('small')).toHaveText('Right by luck');
  await tab(page, 'As if sorted').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the numbers that were compared happened to lead the right way.');
});
