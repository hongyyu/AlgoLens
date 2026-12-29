/* The input, the tabs and the numbers of Longest Substring with At Most K Distinct Characters. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('longest-substring-with-at-most-k-distinct-characters', {
  opens: { boxes: { s: 'abaccc', k: '2' }, say: 'c joins, and now there are 3 different letters. That is one too many.', line: 'counts.merge(s.charAt(right), 1, Integer::sum);', heading: 'lengthOfLongestSubstringKDistinct("abaccc", 2)', meter: ['4 of 6', '3 letters'] },
  tabs: { 'Count the letters': '8 moves', 'Last places': '7 moves', 'Zeros stay': 'Error', 'Order not kept': 'Wrong' },
  mistakes: { 'Zeros stay': 'b leaves, and there is no other b. But with the count 0 it is still in the map.', 'Order not kept': 'a is the first in the order, so it goes. But b is older: it came last at place 1.' },
  ends: {
    'Count the letters': 'Done. "accc" has 4 letters, 2 of them different.',
    'Last places': 'Done. "accc" has 4 letters, 2 of them different.',
    'Zeros stay': 'There is no letter at place 6, so Java stops with an error.',
    'Order not kept': 'Wrong answer: 3. "accc" has 4 letters, 2 of them different.'
  },
  typed: [[{ s: '"eceba"', k: '2' }, { s: 'eceba', k: '2' }], [{ k: ' 1 ' }, { s: 'eceba', k: '1' }]],
  refused: [
    ['s', '', 'Type 1 to 14 characters. This has 0.'],
    ['s', 'a-b', '"-" won\'t work. Use only letters and numbers.'],
    ['k', '0', '"0" won\'t work. Use a whole number from 1 to 9.'],
    ['k', '', '"" won\'t work. Use a whole number from 1 to 9.']
  ],
  fills: {
    Random: ({ s }) => /^[a-e]+$/.test(s),
    'In runs': ({ s }) => /^[a-e]+$/.test(s) && s.match(/(.)\1*/g).every(run => run.length < 5),
    'Never too many': ({ s, k }) => new Set(s).size <= (k ?? 2)
  },
  size: ({ s }) => s.length,
  most: 14,
  longest: { s: 'QWWWMWWMWWWMWW', k: 3 }
});

test('if k is as large as the number of letters, nothing has to leave', async ({ page }) => {
  await type(page, { s: 'abcab', k: '3' });
  await expect(page.locator('#tabs small')).toHaveText(['5 moves', '5 moves', 'Right by luck', 'Right by luck']);
  await tab(page, 'Count the letters').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. "abcab" has 5 letters, 3 of them different.');
  await tab(page, 'Zeros stay').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no letter had to leave. "abcab" has 5 letters.');
});
