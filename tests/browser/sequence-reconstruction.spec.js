/* The input, the tabs and the numbers of Sequence Reconstruction. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many numbers no sequence has right behind the one before them
const gaps = ({ nums, list }) => nums.slice(1).filter((v, i) => !list.some(sequence => sequence.some((x, k) => x === nums[i] && sequence[k + 1] === v))).length;

visualizer('sequence-reconstruction', {
  opens: { boxes: { nums: '[4,1,5,2,3,6]', list: '[[4,1,5,2],[5,2,3],[2,6]]' }, say: '5 is the only one in the queue, and it is at place 2 in nums. 2 joins the queue.', line: 'if (--needs[next] == 0) queue.add(next);', heading: 'sequenceReconstruction([4,1,5,2,3,6], [[4,1,5,2],[5,2,3],[2,6]])', meter: ['3 of 6', '3 places'] },
  tabs: { 'With a queue': 'false', 'Side by side': 'false', 'One order fits': 'Wrong', 'One has them all': 'Right by luck' },
  mistakes: { 'One order fits': '3 comes next, just like in nums. But 6 is in the queue too and could come first.' },
  ends: {
    'With a queue': 'Done. There is more than one order that fits all sequences.',
    'Side by side': 'Done. No sequence has 3 right before 6, so these two could also change places.',
    'One order fits': 'Wrong answer: true. 3 and 6 could also change places.',
    'One has them all': 'Right by luck: 3 and 6 could also change places.'
  },
  typed: [[{ nums: '3 1 2', list: '3 1; 1 2' }, { nums: '[3,1,2]', list: '[[3,1],[1,2]]' }], [{ list: '[[3,1,2],[]]' }, { nums: '[3,1,2]', list: '[[3,1,2]]' }]],
  refused: [
    ['nums', '1 2 2', 'This needs every number from 1 to 3 once. 3 is missing.'],
    ['nums', '9', '"9" won\'t work. Use whole numbers from 1 to 8.'],
    ['list', '[]', 'Type 1 to 7 lists, like [[1,4],[2]]. This has 0.'],
    ['list', '[[1,7]]', '7 is not in nums, so [1,7] does not fit it.'],
    ['list', '[[1,4]]', '[1,4] does not fit nums, where 1 does not come before 4.'],
    ['nums', '1 4 5 2 3 6', '[4,1,5,2] does not fit nums, where 4 does not come before 1.']
  ],
  fills: {
    Random: ({ nums, list }) => list.length > 0 && list.every(sequence => sequence.every((v, i) => !i || nums.indexOf(sequence[i - 1]) < nums.indexOf(v))),
    'Only one order': values => gaps(values) === 0,
    'One gap': values => gaps(values) === 1
  },
  size: ({ nums }) => nums.length,
  least: 2, most: 8,
  longest: { nums: [1, 2, 3, 4, 5, 6, 7, 8], list: [[1, 2, 5, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8], [3, 4, 5, 6]] }
});

test('when every pair is fixed, the first mistake cannot go wrong', async ({ page }) => {
  await type(page, { nums: '1 2 3', list: '[[1,2],[2,3]]' });
  await expect(page.locator('#tabs small')).toHaveText(['true', 'true', 'Right by luck', 'Wrong']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. There was never more than one number in the queue, so no other order fits.');
  await tab(page, 'One order fits').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: there was never a choice.');
  await tab(page, 'One has them all').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: false. No other order fits all sequences.');
});
