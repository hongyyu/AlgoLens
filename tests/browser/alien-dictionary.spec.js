/* The input, the tabs and the numbers of Alien Dictionary. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// what every two words in a row say, or nothing if the first starts with the second and is longer
const rules = list => list.slice(1).map((b, k) => { const a = list[k], i = [...a].findIndex((c, i) => c !== b[i]); return i < 0 ? [] : i < b.length ? [a[i], b[i]] : null; });
// whether some alphabet sorts these words
const sorted = list => { const all = rules(list), left = new Set(list.join('')); if (all.includes(null)) return false; for (let k = left.size; k--;) for (const c of left) if (!all.some(([x, y]) => y === c && left.has(x))) left.delete(c); return !left.size; };

visualizer('alien-dictionary', {
  opens: { boxes: { list: 'wrt wrf ert etw rfk' }, say: 'e is next in the order. Nothing else comes before r, so it joins the queue.', line: 'order.append(c);', heading: 'alienOrder([wrt,wrf,ert,etw,rfk])', meter: ['5 of 5', '3 of 6 letters'] },
  tabs: { 'With a queue': 'kwertf', 'With recursion': 'wkertf', 'Compares all letters': 'Wrong', 'Letters left out': 'Wrong' },
  mistakes: { 'Compares all letters': 'wrf and ert also differ in f and t. But only the first difference says something.', 'Letters left out': 'w joins the queue. But k has no arrow, and this version does not know it.' },
  ends: {
    'With a queue': 'Done. "kwertf" has all 6 letters, and it sorts the words.',
    'With recursion': 'Done. "wkertf" has all 6 letters, and it sorts the words.',
    'Compares all letters': 'Wrong answer: this version finds no alphabet, but the words are sorted by one.',
    'Letters left out': 'Wrong answer: k is missing in "wertf".'
  },
  typed: [[{ list: '["wrt","wrf","er","ett","rftt"]' }, { list: 'wrt wrf er ett rftt' }], [{ list: 'z x' }, { list: 'z x' }]],
  refused: [
    ['list', '', 'Type 1 to 7 words. This has 0.'],
    ['list', 'ab c1', '"c1" won\'t work. Use small letters, up to 5 in a word.'],
    ['list', 'abcdef', '"abcdef" won\'t work. Use small letters, up to 5 in a word.'],
    ['list', 'abcde fghij klm', 'These words have 13 different letters. Up to 10 fit in the picture.']
  ],
  fills: {
    Random: ({ list }) => sorted(list),
    'No alphabet': ({ list }) => !sorted(list),
    'Wrong prefix': ({ list }) => rules(list).includes(null)
  },
  size: ({ list }) => list.length,
  least: 2, most: 7,
  longest: { list: ['mmmwm', 'mmmwm', 'wmmmw', 'wmw'] }
});

test('a word cannot come before its own beginning', async ({ page }) => {
  await type(page, { list: 'abc ab' });
  await expect(page.locator('#tabs small')).toHaveText(['No alphabet', 'No alphabet', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The words are not sorted by any alphabet, so the answer is empty.');
  await tab(page, 'Compares all letters').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the words are not sorted by any alphabet, so the answer is empty.');
  await tab(page, 'Letters left out').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the words are not sorted by any alphabet, so the answer is empty.');
});
