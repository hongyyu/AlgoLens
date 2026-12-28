/* The input, the tabs and the numbers of Sort Colors. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from 0 to 2.';
visualizer('sort-colors', {
  opens: { boxes: { list: '[1,0,1,2,2,1,0,2]' }, say: 'Swap it to the back. 0 comes back, and nobody has checked it, so i stays.', line: 'swap(nums, i, high);', heading: 'sortColors([1,0,1,2,2,1,0,2])', meter: ['5 of 8', '3 of 8'] },
  tabs: { 'One pass': '8 looks', Counting: '16 looks and writes', 'i skips a number': 'Wrong' },
  mistakes: { 'i skips a number': '2 came back, and this version skips it. It is left in the wrong part.' },
  ends: {
    'One pass': 'Done after going through the array once: 8 looks.', Counting: 'Done after going through the array twice: 16 looks and writes.',
    'i skips a number': 'Wrong answer: [0,1,1,2,0,1,2,2] is not sorted.'
  },
  typed: [[{ list: '2 0 1' }, { list: '[2,0,1]' }], [{ list: '{1}' }, { list: '[1]' }]],
  refused: [['list', '', 'Type 1 to 16 numbers. This list has 0.'], ['list', '0'.repeat(17).split('').join(), 'Type 1 to 16 numbers. This list has 17.'], ['list', '0 3', `"3" won't work. ${range}`], ['list', '-1', `"-1" won't work. ${range}`]],
  fills: {
    Random: () => true,
    Reversed: ({ list }) => list.every((v, i) => !i || list[i - 1] >= v),
    'Only 0 and 2': ({ list }) => !list.includes(1)
  },
  most: 16,
  longest: { list: [2, 0, 2, 1, 1, 0, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: '0 1 2' });
  await expect(tab(page, 'i skips a number').locator('small')).toHaveText('Right by luck');
});

test('each bar of the timeline has the color of the number that is checked', async ({ page }) => {
  await type(page, { list: '0 1 2' });
  await expect(page.locator('#bars i')).toHaveCount(4);
  expect(await page.locator('#bars i').evaluateAll(bars => bars.map(bar => bar.className))).toEqual(['in', 'equal', 'done', 'less']);
  const [, red, white, blue] = await page.locator('#bars i').evaluateAll(bars => bars.map(bar => getComputedStyle(bar).backgroundColor));
  expect([red, white, blue]).toEqual(['rgb(223, 15, 92)', 'rgb(255, 255, 255)', 'rgb(31, 92, 246)']);
});
