/* The input, the tabs and the numbers of Remove Element. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from 0 to 50.';
visualizer('remove-element', {
  opens: { boxes: { list: '[0,1,2,2,3,0,4,2]', val: '2' }, say: 'Copy 3 to place 2, and k moves to 3.', line: 'nums[k] = nums[i];', heading: 'k = 3', meter: ['5 of 8', '3 writes'] },
  tabs: { 'Keep and copy': '5 writes', 'Fill from the end': '3 writes', 'Hole not checked': '2 writes, wrong' },
  mistakes: { 'Hole not checked': 'The last number is 2 too, and this version never checks it.' },
  ends: {
    'Keep and copy': 'Done. The first 5 places are the answer, and the rest does not matter.',
    'Fill from the end': 'Done. The first 5 places are the answer, and the rest does not matter.',
    'Hole not checked': 'Wrong answer: 2 is still among the first 6.'
  },
  typed: [
    [{ list: '3 2 2 3', val: ' 3 ' }, { list: '[3,2,2,3]', val: '3' }],
    [{ list: '{1, 50}', val: '100' }, { list: '[1,50]', val: '100' }],
    [{ list: '-0' }, { list: '[0]', val: '100' }]
  ],
  refused: [
    ['list', '', 'Type 1 to 16 numbers. This list has 0.'], ['list', Array(17).fill(1).join(), 'Type 1 to 16 numbers. This list has 17.'],
    ['list', '1 x', `"x" won't work. ${range}`], ['list', '51', `"51" won't work. ${range}`], ['list', '-1', `"-1" won't work. ${range}`], ['list', '1.5', `"1.5" won't work. ${range}`],
    ['val', '', '"" won\'t work. Use a whole number from 0 to 100.'], ['val', '101', '"101" won\'t work. Use a whole number from 0 to 100.'], ['val', '1 2', '"1 2" won\'t work. Use a whole number from 0 to 100.']
  ],
  fills: {
    Random: ({ list, val }) => list.includes(val),
    'Many to remove': ({ list, val }, n) => list.filter(v => v === val).length === Math.ceil(n * .6),
    'At the end': ({ list, val }) => list[0] === val && list.at(-1) === val             // so the mistake always goes wrong, unless there is only one number
  },
  most: 16,
  longest: { list: [50, 50, 50, 50, 50, 50, 50, 10, 20, 30, 40, 50, 50, 50, 50, 50], val: 50 }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: '1 2 3', val: '2' });
  await expect(tab(page, 'Hole not checked').locator('small')).toHaveText('1 write, right by luck');
});

test('the down arrow skips to the next number', async ({ page }) => {
  await goTo(page, 2);
  for (const say of [/^nums\[1\] is 1/, /^nums\[2\] is 2/, /^nums\[3\] is 2/, /^nums\[4\] is 3/]) {
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#say')).toHaveText(say);
  }
});

test('the heading shows the call first, and then k', async ({ page }) => {
  await page.keyboard.press('Home');
  await expect(page.locator('#callName')).toHaveText('removeElement([0,1,2,2,3,0,4,2], 2)');
  await page.keyboard.press('End');
  await expect(page.locator('#callName')).toHaveText('k = 5');
});
