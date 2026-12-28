/* The input, the tabs and the numbers of Intersection of Two Arrays II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -99 to 999.';
visualizer('intersection-of-two-arrays-ii', {
  opens: { boxes: { list: '[4,9,5,4,2]', other: '[9,4,9,8,4,2]' }, say: '4 is in the map, so it goes into the result. Its count goes down to 1.', line: 'result[n++] = num;', heading: 'nums1 = [4,9,5,4,2], nums2 = [9,4,9,8,4,2]', meter: ['7 of 11', '2 numbers'] },
  tabs: { 'Counts in a map': '[9, 4, 4, 2]', 'Sorted, two pointers': '[2, 4, 4, 9]', 'Just a set': '[9, 4, 2], wrong', 'Count stays': '[9, 4, 9, 4, 2], wrong' },
  mistakes: { 'Just a set': '4 is in both arrays once more. But the result is a set, so it only stays there once.', 'Count stays': '9 goes into the result once more, as its count is still 1. But all of them are taken.' },
  ends: { 'Counts in a map': 'Done. 4 numbers are in both arrays.', 'Sorted, two pointers': 'Done. 4 numbers are in both arrays.', 'Just a set': 'Wrong answer: it should be [9, 4, 4, 2].', 'Count stays': 'Wrong answer: it should be [9, 4, 4, 2].' },
  typed: [[{ list: '1 2 2 1', other: '2 2' }, { list: '[1,2,2,1]', other: '[2,2]' }], [{ list: '[-4, 999]', other: '{999}' }, { list: '[-4,999]', other: '[999]' }]],
  refused: [
    ['list', '', 'Type 1 to 10 numbers. This list has 0.'], ['other', '', 'Type 1 to 10 numbers. This list has 0.'], ['other', Array(11).fill(1).join(), 'Type 1 to 10 numbers. This list has 11.'], ['list', '1000', `"1000" won't work. ${range}`],
    ['other', 'x', `"x" won't work. ${range}`]
  ],
  fills: {
    Random: () => true,
    'Many repeats': ({ list, other }) => [...list, ...other].every(v => v >= 1 && v <= 3),
    'Nothing shared': ({ list, other }) => !list.some(v => other.includes(v))
  },
  least: 2, most: 20,
  longest: { list: [990, 991, 992, 993, 994, 995, 996, 997, 998, 990], other: [990, 990, 990, 991, 992, 993, 994, 995, 996, 997] }
});

test('nothing shared is an answer too, and both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: '1 2', other: '3 2' });
  for (const [name, say] of [['Just a set', 'Right by luck: no number is in both arrays more than once.'], ['Count stays', 'Right by luck: no number of nums1 comes more often in nums2.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
  await type(page, { list: '1', other: '3' });
  await tab(page, 'Sorted, two pointers').click();
  await expect(tab(page, 'Sorted, two pointers').locator('small')).toHaveText('[]');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No number is in both arrays.');
});
