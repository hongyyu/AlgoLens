/* The input, the tabs and the numbers of Cutting Ribbons. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('cutting-ribbons', {
  opens: { boxes: { list: '[11,8,7,5]', k: '3' }, say: 'The middle of 1 and 11 is 6. The ribbons give 3 pieces of that length.', line: 'int mid = low + (high - low) / 2;', heading: 'maxLength([11,8,7,5], 3)', meter: ['1 of 4', '3 pieces'] },
  tabs: { 'Search the length': '4 rounds', 'Every length': '5 lengths', 'Joins what is left': 'Wrong', 'Stops at just k': 'Wrong' },
  mistakes: { 'Joins what is left': 'But that is only 1 piece, and not 3. What is left of 4 ribbons cannot be joined.', 'Stops at just k': 'That is just 3, so this version returns 6. But there are 3 pieces of 7 as well.' },
  ends: { 'Search the length': 'Done. The ribbons give 3 pieces of 7, but only 2 of 8.', 'Every length': 'Done. The ribbons give 3 pieces of 7, but only 2 of 8.', 'Joins what is left': 'Wrong answer: 10. The longest that gives 3 pieces is 7.', 'Stops at just k': 'Wrong answer: 6. Pieces of 7 are the longest that give 3.' },
  typed: [[{ list: '[9,7,5]', k: '3' }, { list: '[9,7,5]', k: '3' }], [{ list: '5 7 9', k: '22' }, { list: '[5,7,9]', k: '22' }]],
  refused: [['list', '', 'Type 1 to 6 numbers. This list has 0.'], ['list', '13', '"13" won\'t work. Use whole numbers from 1 to 12.'], ['k', '0', '"0" won\'t work. Use a whole number from 1 to 40.'], ['k', '41', '"41" won\'t work. Use a whole number from 1 to 40.']],
  fills: {
    Random: () => true,
    'All equal': ({ list }) => new Set(list).size === 1,
    'Too many pieces': ({ list, k }) => k > list.reduce((a, b) => a + b)                                                  // so the answer is 0
  },
  size: ({ list }) => list.length,
  most: 6,
  longest: { list: [12, 11, 12, 11, 12, 11], k: 40 }
});

test('if even the shortest pieces are too few, the answer is 0', async ({ page }) => {
  await type(page, { list: '5 7 9', k: '22' });
  for (const name of ['Search the length', 'Every length']) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText('Done. Even pieces of 1 are fewer than 22, so the answer is 0.');
  }
});
