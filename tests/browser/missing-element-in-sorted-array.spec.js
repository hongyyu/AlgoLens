/* The input, the tabs and the numbers of Missing Element in Sorted Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const answer = ({ list, k }) => { let v = list[0]; for (let left = k; left; ) if (!list.includes(++v)) left--; return v; };
visualizer('missing-element-in-sorted-array', {
  opens: { boxes: { list: '[4,5,7,9,10,13,14]', k: '4' }, say: 'Without gaps, 4 + 3 = 7 would stand there. So 2 numbers are missing before it.', line: 'int missing = nums[mid] - nums[0] - mid;', heading: 'missingElement([4,5,7,9,10,13,14], 4)', meter: ['1 of 3', '2 numbers'] },
  tabs: { 'Search the counts': '3 rounds', 'Gap by gap': '5 steps', 'Counts from 1': 'Wrong', 'One too far': 'Wrong' },
  mistakes: { 'Counts from 1': 'Counted from 1, 4 would stand there. So 5 are missing. But the list starts with 4.', 'One too far': 'That is not more than 4, so low goes to 6. But the 4th one comes before 13.' },
  ends: {
    'Search the counts': 'Done. 12 is the 4th missing number. Before it, 6, 8 and 11 are missing.', 'Gap by gap': 'Done. 12 is the 4th missing number. Before it, 6, 8 and 11 are missing.',
    'Counts from 1': 'Wrong answer: 6. The 4th missing number is 12.', 'One too far': 'Wrong answer: 14, which is in the list. The 4th missing number is 12.'
  },
  typed: [[{ list: '[4,7,9,10]', k: '3' }, { list: '[4,7,9,10]', k: '3' }], [{ list: '4 2 1', k: '3' }, { list: '[1,2,4]', k: '3' }]],
  refused: [
    ['list', '', 'Type 1 to 14 numbers. This list has 0.'], ['list', '1 1', '1 is there twice. Use every number once.'], ['list', '1 30', 'The last number can be up to 16 larger than the first. Here it is 29 larger.'],
    ['list', '0', '"0" won\'t work. Use whole numbers from 1 to 999.'], ['k', '0', '"0" won\'t work. Use a whole number from 1 to 9.']
  ],
  fills: { Random: () => true, 'Starts with 1': ({ list }) => list[0] === 1, 'After the last one': values => answer(values) > values.list.at(-1) },
  size: ({ list }) => list.length,
  most: 12,
  longest: { list: [983, 984, 985, 987, 988, 989, 990, 991, 993, 995, 996, 997], k: 5 }
});

test('a list that starts with 1 may be counted from 1, and k has to fit on the line', async ({ page }) => {
  await type(page, { list: '1 3 4 6', k: '2' });
  await expect(tab(page, 'Counts from 1').locator('small')).toHaveText('Right by luck');
  await type(page, { list: '1 2 3 4 5 6 7 8 9 10 11', k: '7' });
  await expect(page.getByRole('alert')).toHaveText('The answer can be up to 16 larger than the first number, so k can be at most 6.');
});
