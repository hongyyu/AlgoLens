/* The input, the tabs and the numbers of Basic Calculator III. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('basic-calculator-iii', {
  opens: { boxes: { list: '2*(8-3-1)+9/3' }, say: '3 goes on the stack of numbers.', line: 'numbers.push(number);', heading: 'calculate("2*(8-3-1)+9/3")', meter: ['13 of 13', '0 brackets'] },
  tabs: { 'Two stacks': '11', 'Call for each bracket': '11', 'Equal ones wait': '15, wrong' },
  mistakes: { 'Equal ones wait': '- goes on top of -. But that is just as strong and came first, so it should go first.' },
  ends: { 'Two stacks': 'Done. The answer is 11.', 'Call for each bracket': 'Done. The answer is 11.', 'Equal ones wait': '15 is wrong. The answer should be 11.' },
  typed: [[{ list: '2*(5+5*2)/3+(6/2+8)' }, { list: '2*(5+5*2)/3+(6/2+8)' }], [{ list: '6 - 4 / 2' }, { list: '6-4/2' }]],
  refused: [
    ['list', '', 'Type 1 to 8 numbers. This has 0.'], ['list', '-1', 'It cannot start with -.'], ['list', '(1+2', 'There is a ( that is never closed.'], ['list', '1/(2-2)', 'This divides by 0.'], ['list', '1^2', '"^" won\'t work. Use whole numbers, +, -, *, / and brackets.'],
    ['list', '99*99*99', 'A part of this gets larger than 99999.']
  ],
  fills: {
    Random: () => true,
    'Equally strong': ({ list }) => list.every((token, i) => i % 2 === 0 || token === '-'),
    'Bracket in bracket': ({ list }, n) => list.filter(token => token === '(').length === Math.min(5, n - 1) && list.join('').endsWith(')'.repeat(Math.min(5, n - 1)))
  },
  size: ({ list }) => list.filter(token => /\d/.test(token)).length,
  most: 8,
  longest: { list: ['93', '-', '(', '(', '90', '+', '96', '+', '91', ')', '*', '90', '-', '90', ')', '-', '88'] }
});

test('the mistake can end in an error, and be right by luck', async ({ page }) => {
  await type(page, { list: '9/(4-3-1+1)' });
  await expect(tab(page, 'Equal ones wait').locator('small')).toHaveText('3, wrong');
  await type(page, { list: '8/(3-2-1+4)' });
  await expect(tab(page, 'Equal ones wait').locator('small')).not.toHaveText('Right by luck');
  await type(page, { list: '1+2+3*4' });
  await expect(tab(page, 'Equal ones wait').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Equal ones wait').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: 15 comes out as well.');
});
