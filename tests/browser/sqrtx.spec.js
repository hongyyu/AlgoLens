/* The input, the tabs and the numbers of Sqrt(x). What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use a whole number from 0 to 2147483647.', root = x => Number.isInteger(Math.sqrt(x));
visualizer('sqrtx', {
  opens: { boxes: { x: '100000' }, say: 'The middle of 0 and 779 is 389. Its square is 151321.', line: 'int mid = low + (high - low) / 2;', heading: 'mySqrt(100000)', meter: ['8 of 17', '-'] },
  tabs: { 'Binary search': '17 rounds', 'Newton\'s method': '11 rounds', 'Square in an int': 'Wrong', 'Returns low': 'Wrong' },
  mistakes: { 'Square in an int': 'The middle of 0 and 100000 is 50000. As an int, its square is -1794967296.', 'Returns low': 'low has gone one past the last number that was small enough, and this version returns it.' },
  ends: {
    'Binary search': 'Done. 316 * 316 is 99856, but 317 * 317 is 100489, and that is too much.', 'Newton\'s method': 'Done. 316 * 316 is 99856, but 317 * 317 is 100489, and that is too much.',
    'Square in an int': 'Wrong answer: 65536. The square root of 100000 is 316.', 'Returns low': 'Wrong answer: 317. Its square is 100489, which is more than 100000.'
  },
  typed: [[{ x: '4' }, { x: '4' }], [{ x: ' 2147483647 ' }, { x: '2147483647' }], [{ x: '8' }, { x: '8' }]],
  refused: ['', '-1', '1.5', '2147483648'].map(text => ['x', text, `"${text}" won't work. ${range}`]),
  fills: { Random: () => true, 'Square number': ({ x }) => root(x), 'One below a square': ({ x }) => root(x + 1) },
  size: ({ x }) => String(x).length,
  most: 10,
  longest: { x: 2147483647 }
});

test('small numbers have squares that fit into an int, and the largest one makes the loop go on for ever', async ({ page }) => {
  await type(page, { x: '40' });
  await expect(tab(page, 'Square in an int').locator('small')).toHaveText('Right by luck');
  await type(page, { x: '2147483647' });
  await expect(tab(page, 'Square in an int').locator('small')).toHaveText('Never ends');
  await tab(page, 'Square in an int').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('low has passed the largest int. It becomes -2147483648, and the loop never ends.');
  await expect(page.locator('#say .equal')).toHaveText('the largest int');
});
