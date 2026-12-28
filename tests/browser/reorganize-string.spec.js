/* The input, the tabs and the numbers of Reorganize String. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const most = ({ s }) => Math.max(...[...s].map(c => s.split(c).length - 1)), half = ({ s }) => Math.floor((s.length + 1) / 2);
visualizer('reorganize-string', {
  opens: { boxes: { s: 'possess' }, say: 'One s joins the result, and the other 2 have to wait.', line: 'result.append(c);', heading: 'reorganizeString("possess")', meter: ['3 of 7', '3 letters'] },
  tabs: { Heap: 'sospses', 'Every other place': 'sesosps', 'Back too early': 'sssospe, wrong', 'In alphabetical order': 'esospss, wrong' },
  mistakes: { 'Back too early': 's is on top again. It joins the result right behind another one.', 'In alphabetical order': 's goes to the places 6, 1, 3 and 5. But 5 and 6 are neighbours.' },
  ends: {
    Heap: 'Done. No two equal letters are neighbours.', 'Every other place': 'Done. No two equal letters are neighbours, and nothing had to be sorted.',
    'Back too early': 'Wrong answer: s stands next to itself, although there is a way without that.', 'In alphabetical order': 'Wrong answer: s stands next to itself, because it did not start at place 0.'
  },
  typed: [[{ s: '"aab"' }, { s: 'aab' }], [{ s: 'a a a b' }, { s: 'aaab' }]],
  refused: [['s', '', 'Type 1 to 12 characters. This has 0.'], ['s', 'abcdefghijklm', 'Type 1 to 12 characters. This has 13.'], ['s', 'aB', '"B" won\'t work. Use only small letters.'], ['s', 'a1', '"1" won\'t work. Use only small letters.']],
  fills: {
    Random: values => most(values) <= half(values),
    'Middle of the alphabet': (values, n) => n < 3 || values.s.split('m').length - 1 === half(values) && /[a-l]/.test(values.s) && (n % 2 || /[n-z]/.test(values.s)),            // so the order of the alphabet is always wrong
    'Too many of one': (values, n) => n < 2 || most(values) > half(values)
  },
  size: ({ s }) => s.length,
  most: 12,
  longest: { s: 'aaaaabbbbccd' }
});

test('if one letter is there too often, the answer is an empty text', async ({ page }) => {
  await type(page, { s: 'aaab' });
  await expect(page.locator('#tabs small')).toHaveText(['""', '""', 'aaba, wrong', '"", by luck']);
  for (const [name, say] of [['Heap', 'The heap is empty, but one more a is left with no place to go. So the answer is "".'], ['Every other place', '3 is more than 2, so some a would always be neighbours. The answer is "".'], ['Back too early', 'Wrong answer: there is no way without equal neighbours, so it should be "".']]) {
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
