/* The input, the tabs and the numbers of Median of Two Sorted Arrays. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -999 to 999.', rising = list => list.every((v, i) => !i || list[i - 1] <= v);
visualizer('median-of-two-sorted-arrays', {
  opens: {
    boxes: { list: '[3,8,9,11]', other: '[1,2,5,7,10]' }, say: '8 is on the left but more than 7 on the right. Take fewer from nums1: 0 to 1.', line: 'if (left1 > right2) {',
    heading: 'findMedianSortedArrays([3,8,9,11], [1,2,5,7,10])', meter: ['1 of 3', '5 of 9']
  },
  tabs: { 'Search for the cut': '3 cuts tried', 'Merge halfway': '5 numbers taken' },
  ends: { 'Search for the cut': 'The total is odd, so the largest on the left is the median: 7.', 'Merge halfway': 'The total is odd, so the last one taken is the median: 7.' },
  typed: [
    [{ list: '3 1', other: '2' }, { list: '[1,3]', other: '[2]' }],                      // they are put in order
    [{ list: '', other: '[4]' }, { list: '[]', other: '[4]' }],
    [{ list: '-999', other: '999' }, { list: '[-999]', other: '[999]' }]
  ],
  refused: [
    ['list', Array(11).fill(1).join(), 'Type 0 to 10 numbers. This list has 11.'], ['list', '1000', `"1000" won't work. ${range}`],
    ['other', 'x', `"x" won't work. ${range}`], ['other', Array(11).fill(1).join(), 'Type 0 to 10 numbers. This list has 11.']
  ],
  fills: {
    Random: ({ list, other }) => rising(list) && rising(other),
    Apart: ({ list, other }) => rising([...list, ...other]),
    Uneven: ({ list, other }, n) => rising(list) && rising(other) && (n > 14 || list.length < other.length)
  },
  most: 20,
  longest: { list: [-999, -820, -705, -508, -440, -341, -242, -100, 500, 999], other: [-901, -822, -703, -604, -505, -406, -307, -208, -199, -110] }
});

test('two empty arrays have no median', async ({ page }) => {
  await type(page, { list: '' });
  await expect(page.locator('#callName')).toHaveText('findMedianSortedArrays([], [1,2,5,7,10])');
  await type(page, { other: '' });
  await expect(page.getByRole('alert')).toHaveText('Type at least one number in one of the arrays.');
  await expect(page.locator('#other')).toHaveAttribute('aria-invalid');
});

test('a longer nums1 changes places with nums2 first', async ({ page }) => {
  await type(page, { list: '1 2 3 4', other: '5' });
  await goTo(page, 1);
  await expect(page.locator('#say')).toHaveText(/^nums1 is longer, so the two change places\./);
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('The total is odd, so the largest on the left is the median: 3.');
  await tab(page, 'Merge halfway').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('The total is odd, so the last one taken is the median: 3.');
});
