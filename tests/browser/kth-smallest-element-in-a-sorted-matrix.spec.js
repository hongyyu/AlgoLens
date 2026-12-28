/* The input, the tabs and the numbers of Kth Smallest Element in a Sorted Matrix. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const all = ({ list }) => list.flat().sort((a, b) => a - b), size = 'Use a whole number from 1 to 25.';
visualizer('kth-smallest-element-in-a-sorted-matrix', {
  opens: { boxes: { list: '[[1,5,7],[8,10,13],[11,14,15]]', k: '6' }, say: '10 is next in its row, and goes into the heap.', line: 'if (c + 1 < n) heap.offer(new int[] { r, c + 1 });', heading: 'kthSmallest(matrix, 6)', meter: ['4 of 6', '6 cells'] },
  tabs: { 'Heap of the rows': '3 at most in the heap', 'Search the value': '4 rounds', 'Right and down': 'Wrong', 'Stops too early': 'Wrong' },
  mistakes: { 'Right and down': '11 and 10 come in. But 10 was reached before, and is there twice now.', 'Stops too early': 'That is k, so this version returns 12. But 12 is not in the matrix.' },
  ends: {
    'Heap of the rows': 'Done. 5 numbers left before it, so 11 on top is the 6th smallest.', 'Search the value': 'Done. low and high have met at 11, so that is the 6th smallest number.',
    'Right and down': 'Wrong answer: the 6th smallest number is 11, and not 10. A cell was counted twice.', 'Stops too early': 'Wrong answer: the 6th smallest number is 11, and not 12.'
  },
  typed: [
    [{ list: '[[1,5,9],[10,11,13],[12,13,15]]', k: '8' }, { list: '[[1,5,9],[10,11,13],[12,13,15]]', k: '8' }], [{ list: '[[-5]]', k: '1' }, { list: '[[-5]]', k: '1' }],
    [{ list: '4 3; 2 1', k: '2' }, { list: '[[1,2],[3,4]]', k: '2' }]                                                   // it is put in order
  ],
  refused: [
    ['list', '', 'Type 1 to 5 rows with 1 to 5 numbers each, like [[1,2],[3,4]].'], ['list', '[[1,2],[3]]', 'Every row has to be equally long. Row 1 has 2, and row 2 has 1.'],
    ['list', '[[1,2]]', 'The matrix has to be square. This one has 1 row and 2 columns.'], ['list', '[[1000]]', '"1000" won\'t work. Use whole numbers from -99 to 999.'],
    ['k', '10', 'k can be at most 9, because the matrix has 9 numbers.'], ['k', '0', `"0" won't work. ${size}`], ['k', '26', `"26" won't work. ${size}`]
  ],
  fills: {
    Random: () => true,
    'Large gaps': values => all(values).every((v, i, sorted) => !i || v - sorted[i - 1] >= 5),
    'Many equal': values => new Set(all(values)).size <= 3
  },
  size: ({ list }) => list.length,
  most: 5,
  longest: { list: [[990, 991, 992, 993, 994], [991, 992, 993, 994, 995], [992, 993, 994, 995, 996], [993, 994, 995, 996, 997], [994, 995, 996, 997, 998]], k: 22 }
});

test('one number needs no search, and both mistakes are right by luck', async ({ page }) => {
  await type(page, { list: '[[7]]' });
  await expect(page.locator('#k')).toHaveValue('1');
  await expect(page.locator('#k-twice small, #k-mid small')).toHaveText(['Right by luck', 'Right by luck']);
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Nothing has to leave, so 7 on top is the 1st smallest.');
  await tab(page, 'Heap of the rows').click();
  await expect(tab(page, 'Heap of the rows')).toHaveAttribute('aria-pressed', 'true');
});
