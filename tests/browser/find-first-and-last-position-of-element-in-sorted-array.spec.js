/* The input, the tabs and the numbers of Find First and Last Position of Element in Sorted Array. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const one = 'Use a whole number from -99 to 999.', there = ({ list, target }) => list.filter(v => v === target).length;
visualizer('find-first-and-last-position-of-element-in-sorted-array', {
  opens: { boxes: { list: '[1,3,4,5,5,6,6,6,6,8]', target: '6' }, say: 'The middle of 0 and 5 is 2. The number there is 4.', line: 'int mid = low + (high - low) / 2;', heading: 'searchRange([1,3,4,5,5,6,6,6,6,8], 6)', meter: ['2 of 6', '6 places'] },
  tabs: { 'Same search twice': '6 rounds', 'Keep the last hit': '7 rounds', 'One place too far': 'Wrong', 'Rounds down': 'Never ends' },
  mistakes: { 'One place too far': 'This version takes place 9 for the last one. But there is no 6 at that place.', 'Rounds down': '6 is not larger, so low goes to 8. But low is 8 already.' },
  ends: { 'Same search twice': 'Done. The 6s stand from place 5 to place 8.', 'Keep the last hit': 'Done. The 6s stand from place 5 to place 8.', 'One place too far': 'Wrong answer: [5, 9]. The last 6 stands at place 8.', 'Rounds down': 'low stays at 8 and high at 9, so the loop never ends.' },
  typed: [[{ list: '[5,7,7,8,8,10]', target: '8' }, { list: '[5,7,7,8,8,10]', target: '8' }], [{ list: '9 2 2', target: '2' }, { list: '[2,2,9]', target: '2' }], [{ list: '[]', target: '0' }, { list: '[]', target: '0' }]],
  refused: [['list', '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15', 'Type 0 to 14 numbers. This list has 15.'], ['list', '1000', '"1000" won\'t work. Use whole numbers from -99 to 999.'], ['target', 'x', `"x" won't work. ${one}`], ['target', '', `"" won't work. ${one}`]],
  fills: { Random: values => there(values) > 0, 'Many of one': (values, n) => there(values) >= n / 2, 'Not there': values => there(values) === 0 },
  most: 14,
  longest: { list: [988, 989, 990, 991, 992, 993, 994, 995, 996, 997, 997, 997, 999, 999], target: 997 }
});

test('without the number, the answer is [-1, -1] in every version', async ({ page }) => {
  await type(page, { target: '7' });
  await expect(page.locator('#k-far small, #k-round small')).toHaveText(['Right by luck', 'Right by luck']);
  for (const [name, start] of [['Same search twice', 'Done. There'], ['Keep the last hit', 'Done. There'], ['One place too far', 'Right by luck: there'], ['Rounds down', 'Right by luck: there']]) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(`${start} is no 7, so the answer is [-1, -1].`);
  }
});
