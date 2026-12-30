/* The input, the tabs and the numbers of Open the Lock. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// the four codes that are one turn away
const round = ([a, b]) => [[+a + 1, +b], [+a + 9, +b], [+a, +b + 1], [+a, +b + 9]].map(([a, b]) => `${a % 10}${b % 10}`);

visualizer('open-the-lock', {
  opens: { boxes: { list: '05 55 89 98', target: '88' }, say: '10 codes are 3 turns away. One turn further, 15 new codes join the queue.', line: 'if (seen.add(next)) queue.add(next);', heading: 'openLock([05,55,89,98], "88")', meter: ['38 of 96', '3 turns'] },
  tabs: { 'With a queue': '6 turns', 'From both ends': '6 turns', 'Stops at 0 and 9': 'Wrong', 'Wheel by wheel': 'Wrong' },
  mistakes: { 'Stops at 0 and 9': 'One turn from 00 is 90, because a wheel goes round. But this version does not go there.', 'Wheel by wheel': 'That makes 4 turns. But every way with so few turns runs into a dead end.' },
  ends: {
    'With a queue': 'Done. The lock opens after 6 turns.',
    'From both ends': 'Done. The lock opens after 6 turns.',
    'Stops at 0 and 9': 'Wrong answer: 16, but 6 turns are enough.',
    'Wheel by wheel': 'Wrong answer: 4. With the dead ends, the lock needs 6 turns.'
  },
  typed: [[{ list: '["01","88"]', target: '20' }, { list: '01 88', target: '20' }], [{ list: '' }, { list: '', target: '20' }]],
  refused: [
    ['list', '1', '"1" won\'t work. Use codes with two digits, like 08.'],
    ['list', '0201', '"0201" won\'t work. Use codes with two digits, like 08.'],
    ['target', '8', 'Type 2 to 2 characters. This has 1.'],
    ['target', 'a1', '"a" won\'t work. Use only the digits 0 to 9.'],
    ['target', '89', '89 is a dead end. The target has to be another code.']
  ],
  fills: {
    Random: ({ list, target }) => !list.includes(target) && !list.includes('00'),
    'One gap': ({ list, target }, n) => round(target).filter(code => list.includes(code)).length === Math.min(3, n),
    'No way in': ({ list, target }) => list.includes('00') || round(target).every(code => list.includes(code))
  },
  size: ({ list }) => list.length,
  most: 20,
  longest: { list: [], target: '70' }
});

test('if the start is a dead end, the lock cannot turn at all', async ({ page }) => {
  await type(page, { list: '00' });
  await expect(page.locator('#tabs small')).toHaveText(['No way', 'No way', 'Right by luck', 'Wrong']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No way leads to 88, so the answer is -1.');
  await tab(page, 'Stops at 0 and 9').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no way leads to 88, so the answer is -1.');
  await tab(page, 'Wheel by wheel').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Wrong answer: 4. But no way leads to 88, so it is -1.');
});
