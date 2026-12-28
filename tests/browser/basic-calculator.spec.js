/* The input, the tabs and the numbers of Basic Calculator. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('basic-calculator', {
  opens: { boxes: { list: '8-(5-(1+2))' }, say: '1 is added: 0 + 1 = 1.', line: 'result += sign * number;', heading: 'calculate("8-(5-(1+2))")', meter: ['7 of 11', '2 brackets'] },
  tabs: { 'Stack of results': '6', 'Stack of signs': '6', 'Brackets left out': '4, wrong' },
  mistakes: { 'Brackets left out': '3 - 1 = 2. But with the brackets, 1 should be added.' },
  ends: { 'Stack of results': 'Done. The answer is 6.', 'Stack of signs': 'Done. The answer is 6.', 'Brackets left out': '4 is wrong. With the brackets, the answer is 6.' },
  typed: [[{ list: '(1+(4+5+2)-3)+(6+8)' }, { list: '(1+(4+5+2)-3)+(6+8)' }], [{ list: ' - ( 3 - 4 ) ' }, { list: '-(3-4)' }]],
  refused: [
    ['list', '', 'Type 1 to 8 numbers. This has 0.'], ['list', '(1', 'There is a ( that is never closed.'], ['list', '1)', 'There is a ) that closes nothing.'], ['list', '()', 'There is nothing between ( and ).'], ['list', '+1', 'It cannot start with +.'],
    ['list', '1--2', 'There is no number between - and -.'], ['list', '2(3)', 'There is nothing between 2 and (. Put an operator there.'], ['list', '2*3', '"*" won\'t work. Use whole numbers, +, - and brackets.'], ['list', `${'('.repeat(13)}1${')'.repeat(13)}`, 'This has 27 numbers and signs. There is room for 25.']
  ],
  fills: {
    Random: () => true,
    'Bracket in bracket': ({ list }, n) => list.filter(token => token === '(').length === Math.min(5, n - 1) && list.join('').endsWith(')'.repeat(Math.min(5, n - 1))),
    'Minus in front': ({ list }) => list[0] === '-' && list[1] === '(' && list.at(-1) === ')'
  },
  size: ({ list }) => list.filter(token => /\d/.test(token)).length,
  most: 8,
  longest: { list: ['-', '(', '99', '-', '98', '-', '(', '97', '+', '96', '-', '(', '95', '-', '94', ')', ')', '+', '93', ')'] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: '1+(2+3)' });
  await expect(tab(page, 'Brackets left out').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Brackets left out').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: without the brackets, 6 comes out as well.');
});
