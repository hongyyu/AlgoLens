/* The input, the tabs and the numbers of High Five. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const ids = ({ list }) => [...new Set(list.map(([id]) => id))].sort((a, b) => a - b);
visualizer('high-five', {
  opens: { boxes: { list: '[[7,91],[7,92],[21,93],[21,97],[7,60],[21,77],[7,65],[7,87],[7,100],[21,100],[21,76]]' }, say: '6 scores are one too many, so the top leaves: 60, the lowest.', line: 'if (heap.size() > 5) heap.poll();',
    heading: 'items = [[7,91],[7,92],[21,93],[21,97],[7,60],[21,77],[7,65],[7,87],[7,100],[21,100],[21,76]]', meter: ['9 of 11', '8 in the heaps'] },
  tabs: { 'Heap of five': 'Never more than 6 each', 'Sort first': 'All 11 are sorted', 'Divides too early': 'Wrong', HashMap: 'Wrong' },
  mistakes: { 'Divides too early': 'Student 7: 13 + 17 + 18 + 18 + 20 is 86. But 435 / 5 would be 87.', HashMap: 'The HashMap gives student 21 first, but 7 should come before that.' },
  ends: {
    'Heap of five': 'Done. Both students have the average of their five best scores.', 'Sort first': 'Done. Both students have the average of their five best scores.',
    'Divides too early': 'Wrong answer: the average of student 7 is 87, and not 86.', HashMap: 'Wrong answer: the averages are right, but student 7 should come first, not 21.'
  },
  typed: [
    [{ list: '[[1,91],[1,92],[2,93],[2,97],[1,60],[2,77],[1,65],[1,87],[1,100],[2,100],[2,76]]' }, { list: '[[1,91],[1,92],[2,93],[2,97],[1,60],[2,77],[1,65],[1,87],[1,100],[2,100],[2,76]]' }],
    [{ list: '1 100 1 90 1 80 1 70 1 60' }, { list: '[[1,100],[1,90],[1,80],[1,70],[1,60]]' }]
  ],
  refused: [
    ['list', '', 'Type 5 to 15 items. This has 0.'], ['list', '1 2 3', 'Every item needs two numbers, like [1,91].'], ['list', '1 1; 1 1; 1 1; 1 1; 2 1', 'Student 1 has just 4 scores. Everybody needs at least 5.'],
    ['list', '0 1; 1 1; 1 1; 1 1; 1 1', '"0" won\'t work. Use whole numbers from 1 to 999.'], ['list', '1 101; 1 1; 1 1; 1 1; 1 1', '"101" won\'t work. Use whole numbers from 0 to 100.']
  ],
  fills: {
    Random: () => true,
    'Ids out of order': (values, n) => n < 10 || ids(values).slice(1).some(id => id % 16 < ids(values)[0] % 16),          // a HashMap with 16 places gives such an id first
    'Ends in 4 or 9': ({ list }) => list.every(([, score]) => score % 5 === 4)                                            // so dividing every score is always wrong
  },
  least: 5, most: 15,
  longest: { list: Array.from({ length: 15 }, (_, i) => [[988, 999, 977][i % 3], 100]) }
});

test('one student has no order, and nothing is lost when every score can be divided', async ({ page }) => {
  await type(page, { list: '5 100; 5 95; 5 90; 5 85; 5 80' });
  await expect(page.locator('#k-early small, #k-hash small')).toHaveText(['Right by luck', 'Right by luck']);
  await tab(page, 'Heap of five').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The student has the average of the five best scores.');
});
