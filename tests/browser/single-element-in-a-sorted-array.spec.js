/* The input, the tabs and the numbers of Single Element in a Sorted Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const rule = 'Every number has to be there twice, but for one.';
visualizer('single-element-in-a-sorted-array', {
  opens: { boxes: { list: '[1,1,3,3,4,4,5,5,7,8,8]' }, say: 'The middle of 6 and 10 is 8. There and behind it stand 7 and 8.', line: 'int mid = low + (high - low) / 2;', heading: 'singleNonDuplicate([1,1,3,3,4,4,5,5,7,8,8])', meter: ['2 of 3', '5 places'] },
  tabs: { 'Search the pairs': '3 rounds', 'XOR of all': '11 numbers', 'Odd places too': 'Wrong', 'Moves by one': 'Never ends' },
  mistakes: { 'Odd places too': 'They are no pair, so high goes to 5. But the partner of 4 stands before it.', 'Moves by one': 'They are a pair, so low goes to 7. But low is 7 already.' },
  ends: { 'Search the pairs': 'Done. low and high have met at place 8, so 7 is the single number.', 'XOR of all': 'Done. All pairs have cancelled out, and 7 is left.', 'Odd places too': 'Wrong answer: 5, which is there twice. The single number is 7.', 'Moves by one': 'low stays at 7 and high at 8, so the loop never ends.' },
  typed: [[{ list: '[1,1,2,3,3,4,4,8,8]' }, { list: '[1,1,2,3,3,4,4,8,8]' }], [{ list: '9 5 9' }, { list: '[5,9,9]' }], [{ list: '7' }, { list: '[7]' }]],
  refused: [['list', '', 'Type 1 to 13 numbers. This list has 0.'], ['list', '1 1 1 2', `1 is there 3 times. ${rule}`], ['list', '1 1 2 2', `${rule} Here, none is there once.`], ['list', '1 2 3', `${rule} Here, 3 are there once.`], ['list', '-1', '"-1" won\'t work. Use whole numbers from 0 to 999.']],
  fills: { Random: () => true, 'Single at the start': ({ list }) => list[0] !== list[1], 'Single at the end': ({ list }) => list.at(-1) !== list.at(-2) },
  size: ({ list }) => (list.length - 1) / 2,
  most: 6,
  longest: { list: [981, 981, 983, 983, 985, 985, 987, 987, 989, 991, 991, 999, 999] }
});

test('looking at odd places can lead out of the list, or back to the right number', async ({ page }) => {
  await type(page, { list: '4 5 5' });
  await expect(tab(page, 'Odd places too').locator('small')).toHaveText('Error');
  await type(page, { list: '4 4 6' });
  await expect(tab(page, 'Odd places too').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Odd places too').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the search came back to the single number.');
});
