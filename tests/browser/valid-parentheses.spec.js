/* The input, the tabs and the numbers of Valid Parentheses. What every such page has to do is in visualizer.js. */
import { expect, idea, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const what = 'Use only round, square and curly brackets.';
// what is left once every pair that fits is out
const rest = s => { for (let was; was !== s;) { was = s; s = s.replace(/\(\)|\[\]|\{\}/g, ''); } return s; };
visualizer('valid-parentheses', {
  opens: { boxes: { list: '{()[(])}' }, say: '( opens, so it goes on the stack.', line: 'stack.push(c);', heading: 'isValid("{()[(])}")', meter: ['5 of 8', '3 brackets'] },
  tabs: { 'Stack of open ones': 'false', 'Stack of closing ones': 'false', 'Only counted': 'true, wrong', 'Rest not checked': 'false, right by luck' },
  mistakes: { 'Only counted': '] comes, but ( was opened last and is still open. Counting does not see that.' },
  ends: {
    'Stack of open ones': '] cannot close (, which was opened last. So s is not valid.', 'Stack of closing ones': '] comes, but ) has to come first. So s is not valid.',
    'Only counted': 'All counts are 0, so this version says true. But the order was wrong.'
  },
  typed: [[{ list: ' ( [ ] ) ' }, { list: '([])' }], [{ list: '"()[]{}"' }, { list: '()[]{}' }]],
  refused: [['list', '', 'Type 1 to 16 characters. This has 0.'], ['list', '('.repeat(17), 'Type 1 to 16 characters. This has 17.'], ['list', '(a)', `"a" won't work. ${what}`], ['list', '<>', `"<" won't work. ${what}`]],
  fills: {
    Valid: ({ list }, n) => list.length === 2 * n && rest(list) === '',
    Crossed: ({ list }, n) => rest(list) !== '' && (n < 2 || ['()', '[]', '{}'].every(([open, close]) => list.split(open).length === list.split(close).length)),          // so counting is always wrong, unless there is only one pair
    'Never closed': ({ list }) => rest(list).length === 1 && '([{'.includes(rest(list))              // so not checking the rest is always wrong
  },
  size: ({ list }) => Math.ceil(list.length / 2),
  most: 8,
  longest: { list: '[]{}([{(])}(' }
});

test('what was never closed is only seen by looking at what is left', async ({ page }) => {
  await type(page, { list: '([]{' });
  await expect(tab(page, 'Rest not checked').locator('small')).toHaveText('true, wrong');
  await tab(page, 'Rest not checked').click();
  await idea(page);
  await expect(page.locator('#say')).toHaveText('This version says true, but 2 brackets are still open.');
  await expect(tab(page, 'Only counted').locator('small')).toHaveText('false, right by luck');
});
