/* The input, the tabs and the numbers of Remove All Adjacent Duplicates in String II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const left = ({ list, k }) => { for (const group = RegExp(`(.)\\1{${k - 1}}`); group.test(list);) list = list.replace(group, ''); return list; };
visualizer('remove-all-adjacent-duplicates-in-string-ii', {
  opens: { boxes: { k: '3', list: 'deeedbbcccbdaa' }, say: 'c is also on top, so the count there goes up to 3.', line: 'stack.peek()[1]++;', heading: '"deeedbbcccbdaa", k = 3', meter: ['10 of 14', '3 letters'] },
  tabs: { 'Stack of groups': '"aa"', 'In place': '"aa"', 'Looks just once': 'Wrong' },
  mistakes: { 'Looks just once': 'Now 3 times b stand together, and nobody looks again. So the answer is wrong.' },
  ends: {
    'Stack of groups': 'Done. From the bottom to the top, the stack has what is left.', 'In place': 'Done. The first 2 letters of left are the answer.',
    'Looks just once': 'Now 3 times b stand together, and nobody looks again. So the answer is wrong.'
  },
  typed: [[{ k: '2', list: '"abba"' }, { k: '2', list: 'abba' }], [{ k: ' 9 ', list: 'a b c' }, { k: '9', list: 'abc' }]],
  refused: [
    ['list', '', 'Type 1 to 16 characters. This has 0.'], ['list', 'a'.repeat(17), 'Type 1 to 16 characters. This has 17.'], ['list', 'a1', '"1" won\'t work. Use only small letters.'],
    ['k', '1', '"1" won\'t work. Use a whole number from 2 to 9.'], ['k', '', '"" won\'t work. Use a whole number from 2 to 9.']
  ],
  fills: {
    Random: () => true,
    Chain: (values, n) => left(values).length === n % values.k,                    // every group goes, but for the last few letters
    'Nothing goes': ({ list }) => !/(.)\1/.test(list)
  },
  size: ({ list }) => list.length,
  most: 16,
  longest: { k: 9, list: 'aaaaabcccccccccb' }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { k: '3', list: 'daaaab' });
  await expect(tab(page, 'Looks just once').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Looks just once').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nothing came together over a gap.');
});
