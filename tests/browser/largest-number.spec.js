/* The input, the tabs and the numbers of Largest Number. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from 0 to 9999.';
visualizer('largest-number', {
  opens: { boxes: { list: '[3,30,34,5,9]' }, say: '3430 is more than 3034, so 34 goes in front of 30.', line: 'return (a + b).compareTo(b + a) > 0;', heading: '"3303459"', meter: ['2 of 10', '7 digits'] },
  tabs: { 'Compare joined': '9534330', 'Compare as numbers': '3430953, wrong', 'Compare as text': '9534303, wrong' },
  mistakes: { 'Compare as numbers': 'As a number, 30 is more than 3, so it goes in front. But 330 beats 303.', 'Compare as text': 'As text, 30 is more than 3, so it goes in front. But 330 beats 303.' },
  ends: {
    'Compare joined': 'Done. The largest number is 9534330.', 'Compare as numbers': 'Wrong answer: 3430953. The best order gives 9534330.',
    'Compare as text': 'Wrong answer: 9534303. The best order gives 9534330.'
  },
  typed: [[{ list: '10 2' }, { list: '[10,2]' }], [{ list: '0,0' }, { list: '[0,0]' }], [{ list: '007' }, { list: '[7]' }]],
  refused: [['list', '', 'Type 1 to 10 numbers. This list has 0.'], ['list', Array(11).fill(1).join(), 'Type 1 to 10 numbers. This list has 11.'], ['list', '10000', `"10000" won't work. ${range}`], ['list', '-3', `"-3" won't work. ${range}`]],
  fills: {
    Random: ({ list }) => !list.includes(0),
    'Look alike': ({ list }) => new Set(list.map(v => `${v}`[0])).size === 1,            // they all start with the same digit
    Zeros: ({ list }) => list.every(v => v === 0)
  },
  most: 10,
  longest: { list: [9999, 1234, 1011, 8765, 7777, 555, 4321, 2121, 3333, 1000] }
});

test('zeros give one 0, and the mistakes get that right', async ({ page }) => {
  await type(page, { list: '0 0 0' });
  await expect(page.locator('#tabs small')).toHaveText(['0', '0, right by luck', '0, right by luck']);
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. They are all 0, so the answer is 0, not 000.');
  await expect(page.locator('#callName')).toHaveText('"0"');
});

test('a long answer is cut short on the tabs and in the words, but not in the code', async ({ page }) => {
  await type(page, { list: '9999 9998 9997 9996' });
  await expect(tab(page, 'Compare joined').locator('small')).toHaveText('99999998999…');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The largest number is 999999…9996.');           // and in the words
  await expect(page.locator('#lines .now u')).toHaveText('"9999999899979996"');
});

test('two long answers are told apart by their first digits', async ({ page }) => {
  await tab(page, 'Compare as numbers').click();
  for (const [list, say] of [
    ['9 1000 2000 3000 4000', 'Wrong answer: it starts with 4…, and the best order with 9…'],
    ['9999 1234 1011 8765 7777 555 4321', 'Wrong answer: the best order gives a larger number.']       // the first 12 digits are the same
  ]) {
    await type(page, { list });
    await page.keyboard.press('End');
    await expect(page.locator('#say')).toHaveText(say);
  }
});
