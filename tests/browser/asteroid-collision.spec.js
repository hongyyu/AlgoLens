/* The input, the tabs and the numbers of Asteroid Collision. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -99 to 99.';
visualizer('asteroid-collision', {
  opens: { boxes: { list: '[-2,4,7,-7,-3,6,1,-5]' }, say: '-7 meets 7. They are equally large, so both explode.', line: 'if (stack.peek() <= -a) stack.pop();', heading: 'asteroids = [-2,4,7,-7,-3,6,1,-5]', meter: ['4 of 8', '0 asteroids'] },
  tabs: { Stack: '3 left', 'In place': '3 left', 'One of two is left': 'Wrong', 'Any + and -': 'Wrong' },
  mistakes: {
    'One of two is left': '-7 meets 7, which is equally large. Both should explode, but here -7 flies on.',
    'Any + and -': '-2 flies left and 4 right, away from each other. This version lets them meet all the same.'
  },
  ends: { Stack: 'Done. 3 asteroids fly on.', 'In place': 'Done. 3 asteroids fly on.', 'One of two is left': 'Wrong answer: [-2, 4, 6] should be left.', 'Any + and -': 'Wrong answer: [-2, 4, 6] should be left.' },
  typed: [[{ list: '5 10 -5' }, { list: '[5,10,-5]' }], [{ list: '{8, -8}' }, { list: '[8,-8]' }]],
  refused: [
    ['list', '', 'Type 1 to 14 numbers. This list has 0.'], ['list', Array(15).fill(1).join(), 'Type 1 to 14 numbers. This list has 15.'], ['list', '100', `"100" won't work. ${range}`],
    ['list', '5 0 -5', "An asteroid needs a size, so 0 won't work."]
  ],
  fills: {
    Random: ({ list }) => !list.includes(0),
    'Equally large': ({ list }, n) => n === 1 || list[0] === -list[1] && list.slice(2).every(v => v > 0),      // so leaving one of two is always wrong, unless there is only one
    'One against all': ({ list }, n) => n === 1 || list.at(-1) === -21 && list.slice(0, -1).every(v => v > 0 && v < 21)
  },
  most: 14,
  longest: { list: [-99, 98, 97, -97, -96, 95, -98, 99, -99, -95, 94, 93, -94, 92] }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: '3 5 -4' });
  for (const [name, say] of [['One of two is left', 'Right by luck: no two that met were equally large.'], ['Any + and -', 'Right by luck: nothing that flies right came behind one that flies left.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
