/* The input, the tabs and the numbers of Min Stack. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('min-stack', {
  opens: { boxes: { list: 'push(5) push(3) push(7) push(3) getMin() pop() top() getMin() pop() pop() getMin()' }, say: 'The top of mins is the smallest number, 3.', line: 'return mins.peek();', heading: 'getMin()', meter: ['4 of 11', '4 numbers'] },
  tabs: { 'Two stacks': 'Second one stays small', Pairs: 'One stack is enough', 'Smaller only': 'Wrong', 'One variable': 'Wrong' },
  mistakes: {
    'Smaller only': '3 goes on the stack. It is as small as the top of mins, but this version leaves it out.',
    'One variable': '3 leaves the stack, but min is still 3. The smallest number is 5 now.'
  },
  ends: {
    'Two stacks': 'Done. No call had to look further than the top.', Pairs: 'Done. No call had to look further than the top.',
    'Smaller only': '1 answer is wrong, because a number was missing in mins.', 'One variable': '1 answer is wrong, because min did not change when the smallest number left.'
  },
  typed: [
    [{ list: 'push 4, getmin' }, { list: 'push(4) getMin()' }],
    [{ list: '["MinStack","push","push","push","getMin","pop","top","getMin"] [[],[-2],[0],[-3],[],[],[],[]]' }, { list: 'push(-2) push(0) push(-3) getMin() pop() top() getMin()' }]      // copied from LeetCode
  ],
  refused: [
    ['list', '', 'Type 1 to 16 calls. This list has 0.'], ['list', 'push(1) '.repeat(17), 'Type 1 to 16 calls. This list has 17.'], ['list', 'min()', '"min" is not a call here. Use push, pop, top or getMin.'],
    ['list', 'push(1) pop() getMin()', 'getMin comes when the stack is empty. Push a number before it.'], ['list', 'push(1000)', '"1000" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: ({ list }) => list[0][0] === 'push',
    'Smallest twice': ({ list }, n) => n < 5 || list[1][1] === list[2][1] && list[0][1] > list[1][1] && list[3][0] === 'pop' && list[4][0] === 'getMin',          // so both mistakes have something to lose
    'Down and up': ({ list }, n) => list.every(([name, x], i) => i < n / 2 ? name === 'push' && (!i || x < list[i - 1][1]) : name !== 'push')
  },
  most: 16,
  longest: { list: [['push', 994], ['push', 993], ['push', 993], ['getMin'], ['pop'], ['push', 995], ['pop'], ['top'], ['getMin'], ['pop'], ['getMin']] }
});

test('a mistake can end in an error, and be right by luck', async ({ page }) => {
  await type(page, { list: 'push(3) push(3) pop() getMin() top()' });
  await expect(tab(page, 'Smaller only').locator('small')).toHaveText('Error');
  await tab(page, 'Smaller only').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('The error ends the program, because a number was missing in mins.');
  await type(page, { list: 'push(2) push(1) getMin()' });
  await expect(tab(page, 'Smaller only').locator('small')).toHaveText('Right by luck');
  await expect(tab(page, 'One variable').locator('small')).toHaveText('Right by luck');
});
