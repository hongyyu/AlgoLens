/* The input, the tabs and the numbers of Evaluate Reverse Polish Notation. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const isNumber = token => /\d/.test(token);
visualizer('evaluate-reverse-polish-notation', {
  opens: { boxes: { list: '9 4 1 - / 2 *' }, say: '1 is a number, so it goes on the stack.', line: 'stack.push(Integer.parseInt(token));', heading: '9 4 1 - / 2 *', meter: ['3 of 7', '3 wait'] },
  tabs: { Stack: '6', 'From the end': '6', 'a and b swapped': '0, wrong' },
  mistakes: { 'a and b swapped': '- takes two numbers. But 1 came last, so it should be b and not a.' },
  ends: { Stack: 'Done. The only number that is left is the answer, 6.', 'From the end': 'Done. The first call has its value now, 6.', 'a and b swapped': '0 is wrong. With a and b the right way round it is 6.' },
  typed: [
    [{ list: '["4","13","5","/","+"]' }, { list: '4 13 5 / +' }],                    // copied from LeetCode
    [{ list: ' 5  -3 * ' }, { list: '5 -3 *' }]
  ],
  refused: [
    ['list', '', 'Type 1 to 8 numbers. This has 0.'], ['list', '1 2 3 4 5 6 7 8 9 + + + + + + + +', 'Type 1 to 8 numbers. This has 9.'], ['list', '1 +', 'There have to be two numbers in front of +. Here is only one.'],
    ['list', '1 2', '2 numbers are left in the end. Add an operator.'], ['list', '3 0 /', 'This divides by 0.'], ['list', 'a b +', '"a" won\'t work. Use whole numbers, +, -, * and /.'], ['list', '99 99 * 99 *', 'A part of this gets larger than 99999.']
  ],
  fills: {
    Random: () => true,
    'Numbers first': ({ list }, n) => list.every((token, i) => isNumber(token) === i < n),
    'Taking turns': ({ list }) => list.every((token, i) => isNumber(token) === (!i || i % 2 === 1))
  },
  size: ({ list }) => (list.length + 1) / 2,
  most: 8,
  longest: { list: ['-99', '-98', '*', '-97', '-94', '+', '+', '-93', '-96', '-', '/', '-91', '-92', '*', '-'] }
});

test('the mistake can end in an error, and be right by luck', async ({ page }) => {
  await type(page, { list: '0 3 / 1 +' });
  await expect(tab(page, 'a and b swapped').locator('small')).toHaveText('Error');
  await tab(page, 'a and b swapped').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Java stops with an error, because nothing can be divided by 0. The answer should be 1.');
  await type(page, { list: '2 3 + 4 *' });
  await expect(tab(page, 'a and b swapped').locator('small')).toHaveText('Right by luck');
});
