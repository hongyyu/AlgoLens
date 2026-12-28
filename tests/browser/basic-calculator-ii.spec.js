/* The input, the tabs and the numbers of Basic Calculator II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const signs = list => list.filter((_, i) => i % 2).join('');
visualizer('basic-calculator-ii', {
  opens: { boxes: { list: '7+8/3-2*4' }, say: '4 comes after ×, so the top changes at once: -2 × 4 = -8.', line: "if (operator == '*') stack.push(stack.pop() * number);", heading: 'calculate("7+8/3-2*4")', meter: ['9 of 9', '3 numbers'] },
  tabs: { Stack: '1', 'Last number': '1', 'Left to right': '12, wrong', 'Last one forgotten': '7, wrong' },
  mistakes: {
    'Left to right': '3 comes after ÷: 15 ÷ 3 = 5. But only 8 should be divided, not the whole sum.',
    'Last one forgotten': '4 is the last number. Behind it comes no operator, so this version forgets it.'
  },
  ends: { Stack: 'Done. The answer is 1.', 'Last number': 'Done. The answer is 1.', 'Left to right': '12 is wrong. The answer should be 1.', 'Last one forgotten': '7 is wrong. The answer should be 1.' },
  typed: [[{ list: ' 3+5 / 2 ' }, { list: '3+5/2' }], [{ list: '"007"' }, { list: '7' }]],
  refused: [
    ['list', '', 'Type 1 to 8 numbers. This has 0.'], ['list', '1+1+1+1+1+1+1+1+1', 'Type 1 to 8 numbers. This has 9.'], ['list', '1+', 'There is no number after +.'], ['list', '-1', 'It cannot start with -.'], ['list', '1*/2', 'There is no number between * and /.'],
    ['list', '1 2', 'There is nothing between 1 and 2. Put an operator there.'], ['list', '(1)', '"(" won\'t work. Use whole numbers, +, -, * and /.'], ['list', '1/0', 'This divides by 0.'], ['list', '100', '"100" won\'t work. Use whole numbers from 0 to 99.']
  ],
  fills: {
    Random: () => true,
    '+ and - only': ({ list }) => !/[*/]/.test(signs(list)),
    'Mostly × and ÷': ({ list }) => !/[+-]/.test(signs(list).slice(1))
  },
  size: ({ list }) => (list.length + 1) / 2,
  most: 8,
  longest: { list: ['97', '*', '99', '+', '88', '*', '92', '-', '92', '*', '90', '+', '88', '/', '98'] }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: '3*4+2-0' });
  for (const [name, say] of [['Left to right', 'Right by luck: from left to right, 14 comes out as well.'], ['Last one forgotten', 'Right by luck: without the last number, 14 comes out as well.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
