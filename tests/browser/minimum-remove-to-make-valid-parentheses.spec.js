/* The input, the tabs and the numbers of Minimum Remove to Make Valid Parentheses. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const what = 'Use only small letters and round brackets.';
// the brackets that are too many
const extra = s => { s = s.replace(/[a-z]/g, ''); while (s.includes('()')) s = s.replace('()', ''); return s; };
visualizer('minimum-remove-to-make-valid-parentheses', {
  opens: { boxes: { list: 'a)b(c(d)e' }, say: '( opens at place 5, so 5 goes on the stack.', line: 'stack.push(i);', heading: 's = "a)b(c(d)e"', meter: ['5 of 9', '1 bracket'] },
  tabs: { 'Stack of places': '"abc(d)e"', 'Two passes': '"ab(cd)e"', 'One pass only': 'Wrong' },
  mistakes: { 'One pass only': 'This version stops here, but a ( is still open. So the result is not valid.' },
  ends: {
    'Stack of places': 'Done. Without those 2 brackets, the text is valid.', 'Two passes': 'Done. Without those 2 brackets, the text is valid.',
    'One pass only': 'This version stops here, but a ( is still open. So the result is not valid.'
  },
  typed: [[{ list: '"lee(t(c)o)de)"' }, { list: 'lee(t(c)o)de)' }], [{ list: ' ) ) ( ( ' }, { list: '))((' }]],
  refused: [['list', '', 'Type 1 to 16 characters. This has 0.'], ['list', 'a'.repeat(17), 'Type 1 to 16 characters. This has 17.'], ['list', 'A(b)', `"A" won't work. ${what}`], ['list', '[a]', `"[" won't work. ${what}`]],
  fills: {
    Random: () => true,
    'Too many of both': ({ list }, n) => n === 1 ? list === '(' : /^\)+\(+$/.test(extra(list)),          // so one pass is never enough
    'Valid already': ({ list }) => extra(list) === ''
  },
  size: ({ list }) => list.length,
  most: 16,
  longest: { list: 'abc)(((((((((()(' }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'a)b(c)' });
  await expect(tab(page, 'One pass only').locator('small')).toHaveText('Right by luck');
  await tab(page, 'One pass only').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: every ( had been closed.');
});
