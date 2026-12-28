/* The input, the tabs and the numbers of Find Median from Data Stream. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const added = list => list.flatMap(([, x]) => x ?? []);
// what every findMedian should return
const medians = list => list.flatMap(([name], i) => { if (name === 'addNum') return []; const all = added(list.slice(0, i)).sort((a, b) => a - b), n = all.length; return (all[(n - 1) >> 1] + all[n >> 1]) / 2; });
const list = 'addNum(5) addNum(8) findMedian() addNum(2) findMedian() addNum(4) findMedian() addNum(9) findMedian()';
visualizer('find-median-from-data-stream', {
  opens: { boxes: { list }, say: 'Both halves are equally large, so the median is (4 + 5) / 2 = 4.5.', line: 'return (small.peek() + large.peek()) / 2.0;', heading: 'findMedian()', meter: ['6 of 9', '6 comparisons'] },
  tabs: { 'Two heaps': '9 comparisons', 'Sorted list': '11 looks or moves', 'Takes turns': 'Wrong', 'Half cut off': 'Wrong' },
  mistakes: { 'Takes turns': 'It is the turn of large. But 4 is smaller than 5 in small, so it is in the wrong half.', 'Half cut off': '(5 + 8) / 2 is 6 in whole numbers. But the median is 6.5.' },
  ends: {
    'Two heaps': 'Done. The median was on top every time, without looking at the other numbers.', 'Sorted list': 'Done. With more numbers, more and more of them would have to move up.',
    'Takes turns': '1 answer is wrong, because some numbers were in the wrong half.', 'Half cut off': '2 answers are wrong, because the half was cut off.'
  },
  typed: [
    [{ list: 'addnum 5, findMedian' }, { list: 'addNum(5) findMedian()' }],
    [{ list: '["MedianFinder","addNum","addNum","findMedian","addNum","findMedian"]\n[[],[1],[2],[],[3],[]]' }, { list: 'addNum(1) addNum(2) findMedian() addNum(3) findMedian()' }]
  ],
  refused: [
    ['list', '', 'Type 1 to 14 calls. This list has 0.'], ['list', 'findMedian()', 'findMedian comes when there is no number. Add one before it.'], ['list', 'addNum', 'addNum needs a number, like addNum(5).'],
    ['list', 'add(1)', '"add" is not a call here. Use addNum or findMedian.'], ['list', 'addNum(1000)', '"1000" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: () => true,
    'Large to small': ({ list }) => added(list).every((v, i, all) => !i || all[i - 1] > v),
    'Medians with a half': ({ list }, n) => n < 3 || medians(list).some(v => !Number.isInteger(v))                     // so cutting the half off is always wrong
  },
  size: ({ list }) => list.length,
  most: 14,
  longest: { list: [['addNum', 999], ['addNum', -99], ['findMedian'], ['addNum', 998], ['findMedian'], ['addNum', -98], ['addNum', 997], ['addNum', 996], ['findMedian'], ['addNum', -97], ['addNum', 995], ['addNum', 994], ['addNum', 993], ['findMedian']] }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: 'addNum(1) addNum(3) findMedian()' });
  for (const [name, say] of [['Takes turns', 'Right by luck: the tops of the heaps were right each time.'], ['Half cut off', 'Right by luck: no median had a half.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
