/* The input, the tabs and the numbers of Kth Largest Element in an Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -999 to 999.';
visualizer('kth-largest-element-in-an-array', {
  opens: {
    boxes: { list: '[8,1,8,6,5,7,3,2,5]', k: '3' }, say: '5 is equal to the pivot, so it stays in the middle.', line: 'else i++;',
    heading: 'findKthLargest([8,1,8,6,5,7,3,2,5], 3)', meter: ['8 of 15', '9 could be it']
  },
  tabs: { Quickselect: '15 comparisons', 'Min-heap of k': '15 heap calls', 'Max-heap of k': 'Wrong' },
  mistakes: { 'Max-heap of k': '4 numbers are one too many, so the top leaves. But 8 is one of the 3 largest: it is lost.' },
  ends: {
    Quickselect: 'Place 6 is in the middle part, so the answer is 7. The other parts were never sorted.',
    'Min-heap of k': 'The heap has the 3 largest, and the smallest of those is the answer: 7.',
    'Max-heap of k': 'Wrong answer: 3 instead of 7. The heap kept the 3 smallest.'
  },
  typed: [
    [{ list: '3,2,1,5,6,4', k: '2' }, { list: '[3,2,1,5,6,4]', k: '2' }],
    [{ list: '[-999] [999]' }, { list: '[-999,999]', k: '2' }],
    [{ list: '7' }, { list: '[7]', k: '1' }]                                             // a list too short for k makes k smaller
  ],
  refused: [
    ['list', '', 'Type 1 to 15 numbers. This list has 0.'], ['list', Array(16).fill(1).join(), 'Type 1 to 15 numbers. This list has 16.'], ['list', '1000', `"1000" won't work. ${range}`],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 15.'], ['k', '10', 'k can be at most 9, because the list has 9 numbers.']
  ],
  fills: {
    Random: () => true,
    Sorted: ({ list }) => list.every((v, i) => !i || list[i - 1] <= v),
    Repeats: ({ list }) => new Set(list).size <= 3
  },
  most: 15,
  longest: { list: [-130, -102, -117, -999, -108, -125, -101, -109, -114, -122, -103, -999, -106, -128, -111], k: 14 }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: '4 4 4', k: '2' });
  await tab(page, 'Max-heap of k').click();
  await expect(tab(page, 'Max-heap of k').locator('small')).toHaveText('Right by luck');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: 4 is the 2nd largest and also the 2nd smallest.');
});

test('the same list always gets the same pivots, so a step can be shown to somebody else', async ({ page }) => {
  const words = () => page.evaluate(() => run.steps.map(s => s.say).join());
  const before = await words();
  await page.reload();
  expect(await words()).toBe(before);
});
