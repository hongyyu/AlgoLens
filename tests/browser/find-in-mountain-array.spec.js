/* The input, the tabs and the numbers of Find in Mountain Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const flat = 'This is no mountain. The numbers have to go up to a peak and then down, like [1,3,5,2].', peakOf = list => list.indexOf(Math.max(...list));
visualizer('find-in-mountain-array', {
  opens: { boxes: { list: '[3,6,8,9,8,7,6,5,4,3,1]', target: '8' }, say: 'The middle of 0 and 5 is 2. There and behind it stand 8 and 9.', line: 'int mid = low + (high - low) / 2;', heading: 'findInMountainArray(8, [3,6,8,9,8,7,6,5,4,3,1])', meter: ['2 of 6', '4 calls'] },
  tabs: { 'Three searches': '10 calls', 'Reads nothing twice': '6 calls', 'Right side first': 'Wrong', 'As if sorted': 'Wrong' },
  mistakes: { 'Right side first': 'This is 8, so the search ends here. But the first 8 stands at place 2.', 'As if sorted': '7 is smaller than 8, so low goes to 6. But the first 8 stands at place 2.' },
  ends: {
    'Three searches': 'Done. The first 8 stands at place 2. That took 10 calls of get().', 'Reads nothing twice': 'Done. The first 8 stands at place 2. That took 6 calls of get().',
    'Right side first': 'Wrong answer: 4. The left side has 8 too, and place 2 comes first.', 'As if sorted': 'Wrong answer: -1. But the first 8 stands at place 2.'
  },
  typed: [[{ list: '[1,2,3,4,5,3,1]', target: '3' }, { list: '[1,2,3,4,5,3,1]', target: '3' }], [{ list: '0 5 1', target: '2' }, { list: '[0,5,1]', target: '2' }]],
  refused: [['list', '1 2', 'Type 3 to 14 numbers. This list has 2.'], ['list', '1 2 3', flat], ['list', '3 2 1', flat], ['list', '1 3 3 2', flat], ['target', '', '"" won\'t work. Use a whole number from -99 to 999.']],
  fills: {
    Random: ({ list, target }) => list.includes(target),
    'On both sides': ({ list, target }) => list.indexOf(target) < list.lastIndexOf(target),                              // so the right side first is always wrong
    'Only on the right': ({ list, target }) => list.indexOf(target) > peakOf(list)
  },
  least: 3, most: 14,
  longest: { list: [971, 972, 973, 974, 980, 984, 988, 990, 993, 994, 995, 998, 987, 984], target: 976 }
});

test('the numbers that were read stand in front, and are not read again', async ({ page }) => {
  await tab(page, 'Reads nothing twice').click();
  const kept = () => page.evaluate(() => run.steps[step].at.filter(({ sheet, gone }) => sheet === 1 && !gone).length);
  await page.keyboard.press('Home');
  expect(await kept()).toBe(0);
  await page.keyboard.press('End');
  expect(await kept()).toBe(6);
  await expect(page.locator('.meter dd').last()).toHaveText('6 calls');
});
