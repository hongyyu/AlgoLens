/* The input, the tabs and the numbers of Basic Calculator IV. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('basic-calculator-iv', {
  opens: { boxes: { list: '(a+b)*(a-b)+e', given: 'e=4' }, say: 'b has no value, so it stays a letter.', line: 'parts.push(Map.of(token, 1));', heading: '"(a+b)*(a-b)+e"', meter: ['10 of 13', '1 bracket'] },
  tabs: { 'Two stacks': '3 terms', Recursion: '3 terms', 'ab is not ba': '5 terms, wrong' },
  mistakes: { 'ab is not ba': 'ab and ba are the same, but this version keeps them apart: aa - ab + ba - bb.' },
  ends: {
    'Two stacks': 'Done. The answer has 3 terms, those with the most letters first.', Recursion: 'Done. The answer has 3 terms, those with the most letters first.',
    'ab is not ba': 'Wrong answer: 5 terms, but 3 would do, as some of them are the same.'
  },
  typed: [[{ list: 'e + 8 - a + 5', given: '["e"], [1]' }, { list: 'e+8-a+5', given: 'e=1' }], [{ list: '(e + 8) * (e - 8)', given: '' }, { list: '(e+8)*(e-8)', given: '' }], [{ given: ' e = -2, f=3 ' }, { given: 'e=-2 f=3' }]],
  refused: [
    ['list', '', 'Type 1 to 6 numbers and letters. This has 0.'], ['list', 'a+b+c+d+e+f+g', 'Type 1 to 6 numbers and letters. This has 7.'], ['list', 'ab', 'There is nothing between a and b. Put an operator there.'], ['list', 'a/b', '"/" won\'t work. Use whole numbers, small letters, +, -, * and brackets.'],
    ['list', '99*99*a*99', 'A part of this gets larger than 99999.'], ['given', 'e', 'Every letter here needs a value, like e=1.'], ['given', 'e=1 e=2', 'e is there twice.'],
    ['given', 'e=100', '"100" won\'t work. Give small letters a value from -99 to 99, like e=1.'], ['given', 'a=1 b=2 c=3 d=4', 'Give up to 3 letters a value. These are 4.']
  ],
  fills: {
    Random: () => true,
    'Sum times sum': ({ list }, n) => n < 2 || list[0] === '(' && list.at(-1) === ')' && list.filter(token => token === '*').length === 1,
    '+ and - only': ({ list }) => !list.some(token => '*()'.includes(token))
  },
  size: ({ list }) => list.filter(token => /^(\d+|[a-z])$/.test(token)).length,
  most: 6,
  longest: { list: ['(', 'a', '-', 'b', '-', '99', ')', '*', '(', 'c', '-', 'd', '-', 'e', ')'], given: [['e', -99]] }
});

test('everything can cancel out, and the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'a*b-a*b' });
  await expect(tab(page, 'Two stacks').locator('small')).toHaveText('0 terms');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Everything has cancelled out, so the answer is empty.');
  await expect(tab(page, 'ab is not ba').locator('small')).toHaveText('Right by luck');
});
