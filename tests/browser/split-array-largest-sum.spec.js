/* The input, the tabs and the numbers of Split Array Largest Sum. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('split-array-largest-sum', {
  opens: { boxes: { list: '[2,7,10,3,8,2,5]', k: '3' }, say: 'The middle of 10 and 37 is 23. If no sum may be larger, it takes 2 parts.', line: 'int mid = low + (high - low) / 2;', heading: 'splitArray([2,7,10,3,8,2,5], 3)', meter: ['1 of 5', '22'] },
  tabs: { 'Search the sum': '5 rounds', 'Table of best cuts': '18 cells', 'Counts the cuts': 'Wrong', 'Cuts at the average': 'Wrong' },
  mistakes: { 'Counts the cuts': '3 cuts are not more than 3, so high goes to 13. But 3 cuts make 4 parts.', 'Cuts at the average': 'This is the last part, so 5 has to go in as well. It makes 18, and 15 would do.' },
  ends: {
    'Search the sum': 'Done. With 15, 3 parts are enough. With 14, it would take 4.', 'Table of best cuts': 'Done. All 7 numbers in 3 parts have a largest sum of 15 at best.',
    'Counts the cuts': 'Wrong answer: 11. That takes 4 parts. With 3, the largest sum is 15.', 'Cuts at the average': 'Wrong answer: 18. With better cuts, the largest sum is only 15.'
  },
  typed: [[{ list: '[7,2,5,10,8]', k: '2' }, { list: '[7,2,5,10,8]', k: '2' }], [{ list: '1 4 4', k: '3' }, { list: '[1,4,4]', k: '3' }]],
  refused: [['list', '', 'Type 1 to 8 numbers. This list has 0.'], ['list', '13', '"13" won\'t work. Use whole numbers from 1 to 12.'], ['k', '6', '"6" won\'t work. Use a whole number from 1 to 5.'], ['k', '', '"" won\'t work. Use a whole number from 1 to 5.']],
  fills: {
    Random: ({ list, k }) => k <= list.length,
    'Small to large': ({ list }) => list.every((v, i) => !i || list[i - 1] <= v),
    'One large one': ({ list }) => list.filter(v => v === 12).length === 1 && list.filter(v => v <= 4).length === list.length - 1
  },
  size: ({ list }) => list.length,
  most: 8,
  longest: { list: [12, 11, 12, 11, 12, 11, 12, 11], k: 5 }
});

test('k goes down with the numbers, and the pane says how large a part may be', async ({ page }) => {
  await type(page, { list: '5 1' });
  await expect(page.locator('#k')).toHaveValue('2');
  await type(page, { k: '3' });
  await expect(page.getByRole('alert')).toHaveText('k can be at most 2, because the list has 2 numbers.');
  const pane = () => page.evaluate(() => { const { tags, line, vars } = run.steps[step]; return [tags.map(({ name }) => name).join(), line === null, vars.mid]; });
  await type(page, { k: '2' });
  await expect(tab(page, 'Search the sum').locator('small')).toHaveText('1 round');
  expect(await pane()).toEqual(['', true, undefined]);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  expect(await pane()).toEqual(['at most 5', false, 'mid = 5']);
});
