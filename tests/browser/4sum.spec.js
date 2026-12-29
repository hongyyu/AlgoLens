/* The input, the tabs and the numbers of 4Sum. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const makes = ({ list, target }) => list.some((a, i) => list.some((b, j) => list.some((c, k) => list.some((d, l) => i < j && j < k && k < l && a + b + c + d === target))));
visualizer('4sum', {
  opens: { boxes: { list: '[2,-2,0,1,-1,-2]', target: '-3' }, say: '-2 + (-2) + (-1) + 2 = -3. That is one, and both pointers go on.', line: 'found.add(List.of(nums[i], nums[j], nums[left++], nums[right--]));', heading: 'fourSum([2,-2,0,1,-1,-2], -3)', meter: ['1 of 6', '1 four'] },
  tabs: { 'Two loops, both ends': '6 looks', 'Down to two': '6 looks', 'Stops too early': 'Wrong', 'Skips too much': 'Wrong' },
  mistakes: { 'Stops too early': '-2 is more than -3, so this version stops. But numbers below 0 make a sum smaller.', 'Skips too much': '-2 is the same as the number before it, so it is skipped. But that one is i itself.' },
  ends: { 'Two loops, both ends': 'Done. These are both of them.', 'Down to two': 'Done. These are both of them.', 'Stops too early': 'Wrong answer: both of them are missing.', 'Skips too much': 'Wrong answer: both of them are missing.' },
  typed: [[{ list: '[1,0,-1,0,-2,2]', target: '0' }, { list: '[1,0,-1,0,-2,2]', target: '0' }], [{ list: '2 2 2 2 2', target: '8' }, { list: '[2,2,2,2,2]', target: '8' }]],
  refused: [
    ['list', '1 2 3', 'Type 4 to 8 numbers. This list has 3.'],
    ['list', '1 2 3 100', '"100" won\'t work. Use whole numbers from -99 to 99.'],
    ['target', '400', '"400" won\'t work. Use a whole number from -396 to 396.']
  ],
  fills: {
    Random: input => makes(input),
    'Many equal ones': input => makes(input) && new Set(input.list).size <= 3,
    'Mostly below 0': input => makes(input) && input.list.every(v => v <= 1)
  },
  size: ({ list }) => list.length,
  least: 4, most: 8,
  longest: { list: [99, -98, 99, -99, -99, -99, -98], target: -197 }
});

test('four equal numbers can be one answer', async ({ page }) => {
  await type(page, { list: '2 2 2 2 2 2', target: '8' });
  await expect(page.locator('#tabs small')).toHaveText(['1 look', '1 look', 'Right by luck', 'Wrong']);
  await tab(page, 'Two loops, both ends').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. That is the only one.');
  await tab(page, 'Skips too much').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: [2,2,2,2] is missing.');
});
