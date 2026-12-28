/* The input, the tabs and the numbers of Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit. What every such page has
   to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const apart = list => Math.max(...list) - Math.min(...list), numbers = 'Use whole numbers from -99 to 999.', one = 'Use a whole number from 0 to 999.';
visualizer('longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit', {
  opens: { boxes: { list: '[2,4,1,9,5,4,3,7]', limit: '4' }, say: 'left goes past 2, which is on no top. Now 9 and 1 are 8 apart, still too much.', line: 'left++;', heading: 'nums = [2,4,1,9,5,4,3,7], limit = 4', meter: ['4 of 8', '3 numbers'] },
  tabs: { 'Two heaps': '4 numbers', 'Two deques': '4 numbers', 'Only neighbours': '5, wrong', 'Old ones stay': '3, wrong' },
  mistakes: { 'Only neighbours': '4 is just 1 away from 5, so it joins. But 9 and 4 are 5 apart.', 'Old ones stay': '7 joins. 9 is still on top of max, though it has left. So left goes on for nothing.' },
  ends: {
    'Two heaps': 'Done. The longest window has 4 numbers, and any two of them are at most 4 apart.', 'Two deques': 'Done. The longest window has 4 numbers, and any two of them are at most 4 apart.',
    'Only neighbours': 'Wrong answer: 5. The longest window in which any two numbers are close enough has 4.', 'Old ones stay': 'Wrong answer: 3. The longest window in which any two numbers are close enough has 4.'
  },
  typed: [[{ list: '[8,2,4,7]', limit: '4' }, { list: '[8,2,4,7]', limit: '4' }], [{ list: '4 2 2 2 4 4 2 2', limit: '0' }, { list: '[4,2,2,2,4,4,2,2]', limit: '0' }]],
  refused: [['list', '', 'Type 1 to 12 numbers. This list has 0.'], ['list', '1000', `"1000" won't work. ${numbers}`], ['limit', '-1', `"-1" won't work. ${one}`], ['limit', '', `"" won't work. ${one}`]],
  fills: {
    Random: () => true,
    'One high jump': ({ list, limit }, n) => n < 2 || list.slice(1).every(v => list[0] - v > limit) && apart(list.slice(1)) <= limit,                            // so an old number on top is always wrong
    'Small steps up': ({ list, limit }, n) => list.every((v, i) => !i || v > list[i - 1] && v - list[i - 1] <= limit) && (n < 3 || apart(list) > limit)            // and here comparing neighbours is
  },
  most: 12,
  longest: { list: [990, 999, -99, 998, 997, -98, 996, 995, -97, 994, 993, 992], limit: 100 }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: '1 2 3', limit: '5' });
  for (const [name, say] of [['Only neighbours', 'Right by luck: comparing neighbours was enough here.'], ['Old ones stay', 'Right by luck: an old number on top did no harm.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('3, right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
