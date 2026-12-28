/* The input, the tabs and the numbers of Top K Frequent Elements. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const counts = list => [...new Set(list)].sort((a, b) => a - b).map(v => list.filter(x => x === v).length), range = 'Use whole numbers from -99 to 999.';
visualizer('top-k-frequent-elements', {
  opens: { boxes: { list: '[4,1,2,1,5,4,2,1,3,4,2,1]', k: '3' }, say: '4 numbers are one too many, so the top leaves: 3, the least frequent.', line: 'if (heap.size() > k) heap.poll();', heading: 'nums = [4,1,2,1,5,4,2,1,3,4,2,1], k = 3', meter: ['4 of 5', '3 in the heap'] },
  tabs: { 'Heap of k': '4 at most in the heap', Buckets: 'No sorting at all', 'Compares the numbers': 'Wrong', 'One per bucket': 'Wrong' },
  mistakes: { 'Compares the numbers': '4 numbers are one too many, so the top leaves. But 1 is one of the 3 most frequent.', 'One per bucket': '4 is there 3 times too. In bucket 3 it takes the place of 2, which is lost.' },
  ends: { 'Heap of k': 'Done. These 3 numbers are there most often.', Buckets: 'Done. These 3 numbers are there most often, and nothing had to be sorted.', 'Compares the numbers': 'Wrong answer: 1 is there 4 times, but it is not in the result.', 'One per bucket': 'Wrong answer: 2 is there 3 times, but it is not in the result.' },
  typed: [[{ list: '[1,1,1,2,2,3]', k: '2' }, { list: '[1,1,1,2,2,3]', k: '2' }], [{ list: '-1 7 7 21', k: '1' }, { list: '[-1,7,7,21]', k: '1' }]],
  refused: [['list', '', 'Type 1 to 14 numbers. This list has 0.'], ['list', '1000', `"1000" won't work. ${range}`], ['k', '6', '"6" won\'t work. Use a whole number from 1 to 5.'], ['k', '0', '"0" won\'t work. Use a whole number from 1 to 5.']],
  fills: {
    Random: () => true,
    'Small ones often': ({ list }) => counts(list).every((n, i, all) => !i || all[i - 1] >= n),
    'Equally often': ({ list }) => Math.max(...counts(list)) - Math.min(...counts(list)) <= 1
  },
  most: 14,
  longest: { list: [990, 990, 990, 991, 991, 991, 992, 992, 993, 993, 994, 995, 996, 997], k: 5 }
});

test('k cannot be more than there are different numbers', async ({ page }) => {
  await type(page, { list: '5 5 6' });
  await expect(page.locator('#k')).toHaveValue('2');
  await expect(tab(page, 'Compares the numbers').locator('small')).toHaveText('Right by luck');
  await type(page, { k: '3' });
  await expect(page.getByRole('alert')).toHaveText('k can be at most 2, because the list has 2 different numbers.');
});
