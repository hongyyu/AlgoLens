/* The input, the tabs and the numbers of Sum of Mutated Array Closest to Target. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const sum = list => list.reduce((a, b) => a + b);
visualizer('sum-of-mutated-array-closest-to-target', {
  opens: { boxes: { list: '[6,1,8,4,7]', target: '22' }, say: 'The middle of 0 and 8 is 4. Then 3 numbers are cut, and the sum is 17.', line: 'int mid = low + (high - low) / 2;', heading: 'findBestValue([6,1,8,4,7], 22)', meter: ['1 of 3', '1 sum'] },
  tabs: { 'Search the value': '3 rounds', 'Sort first': '3 numbers', 'Next one forgotten': 'Wrong', 'Shared out evenly': 'Wrong' },
  mistakes: { 'Next one forgotten': 'The sum of 5 is 20, 2 away from 22. But the sum of 6 is 23, only 1 away.', 'Shared out evenly': 'But 1 and 4 are smaller than 22 / 5. So the sum is only 17, and not 22.' },
  ends: {
    'Search the value': 'Done. With 6, the sum is 23, and no value comes closer to 22.', 'Sort first': 'Done. With 6, the sum is 23, and no value comes closer to 22.',
    'Next one forgotten': 'Wrong answer: 5. With 6, the sum comes closer to 22.', 'Shared out evenly': 'Wrong answer: 4. With 6, the sum is 23, which is closer to 22.'
  },
  typed: [[{ list: '[60864,25176,27249,21296,20204]', target: '56803' }, { list: '[60864,25176,27249,21296,20204]', target: '56803' }], [{ list: '4 9 3', target: '10' }, { list: '[4,9,3]', target: '10' }]],
  refused: [['list', '', 'Type 1 to 10 numbers. This list has 0.'], ['list', '0', '"0" won\'t work. Use whole numbers from 1 to 99999.'], ['target', '0', '"0" won\'t work. Use a whole number from 1 to 99999.'], ['target', '100000', '"100000" won\'t work. Use a whole number from 1 to 99999.']],
  fills: {
    Random: ({ target }) => target > 0,
    'Small and large': ({ list }) => list.every((v, i) => i % 2 ? v >= 9 : v <= 2),
    'Target too large': ({ list, target }) => target > sum(list)                                                         // so nothing should be cut
  },
  size: ({ list }) => list.length,
  most: 10,
  longest: { list: [92197, 96231, 90851, 95921, 97201, 94581, 99056], target: 99999 }
});

test('if two values are equally close, the smaller one is the answer', async ({ page }) => {
  await type(page, { list: '4 9 3', target: '10' });
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Both are equally close, and then the smaller one is the answer: 3.');
  await expect(tab(page, 'Next one forgotten').locator('small')).toHaveText('Right by luck');
});
