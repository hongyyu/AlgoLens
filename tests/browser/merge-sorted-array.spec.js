/* The input, the tabs and the numbers of Merge Sorted Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const own = ({ list, other }) => list.slice(0, list.length - other.length), range = 'Use whole numbers from -99 to 999.', together = 'They can have up to 14 numbers together. These have 15.';
visualizer('merge-sorted-array', {
  opens: { boxes: { list: '[2,5,7,9,0,0,0]', other: '[1,3,8]' }, say: '7 is larger than 3, so it goes to place 4.', line: 'if (i >= 0 && nums1[i] > nums2[j]) nums1[k] = nums1[i--];', heading: 'nums1 = [2,5,7,9,0,0,0], m = 4, nums2 = [1,3,8], n = 3', meter: ['3 of 7', '0 numbers'] },
  tabs: { 'From the back': 'No extra room', 'With a copy': 'Room for 4 more', 'From the front': 'Wrong', 'Rest forgotten': 'Wrong' },
  mistakes: { 'From the front': '1 is smaller than 2, so it goes to place 0. But the 2 there was not read yet.', 'Rest forgotten': 'nums1 is used up, so the loop ends. But 1 is still in nums2.' },
  ends: {
    'From the back': 'Done. nums2 is used up, and every number is in its place.', 'With a copy': 'Done. Every number is in its place.', 'From the front': 'Wrong answer: 4 numbers are gone, because they were written over before they were read.',
    'Rest forgotten': 'Wrong answer: the first place of nums1 was never filled.'
  },
  typed: [
    [{ list: '[1,2,3,0,0,0]', other: '[2,5,6]' }, { list: '[1,2,3,0,0,0]', other: '[2,5,6]' }], [{ list: '3 1', other: '4 2 9' }, { list: '[1,3,0,0,0]', other: '[2,4,9]' }],            // the zeros can be left out
    [{ other: '5' }, { list: '[1,3,0]', other: '[5]' }], [{ list: '[1]', other: '[]' }, { list: '[1]', other: '[]' }]
  ],
  refused: [
    ['list', '1 2 3 4 5 6 7 8 9 10 11 12', together], ['other', '1 2 3 4 5 6 7 8 9 10 11', together], ['list', 'x', `"x" won't work. ${range}`], ['other', '1000', `"1000" won't work. ${range}`]
  ],
  fills: {
    Random: () => true,
    'Smallest in nums2': (values, n) => n < 2 || values.other[0] < values.list[0],                                         // so the rest of nums2 always matters
    'Largest in nums2': values => own(values).every(v => values.other.every(x => x > v))
  },
  size: ({ list }) => list.length,
  most: 14,
  longest: { list: [990, 991, 992, 993, 994, 995, 996, 997, 998, 999, 999, 0, 0, 0], other: [-99, -98, -97] }
});

test('both mistakes are right by luck when nums2 comes after nums1', async ({ page }) => {
  await type(page, { list: '1 2', other: '3 4' });
  for (const [name, say] of [['From the front', 'Right by luck: nothing was written over before it was read.'], ['Rest forgotten', 'Right by luck: nums2 was used up first.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
