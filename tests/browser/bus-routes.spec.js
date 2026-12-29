/* The input, the tabs and the numbers of Bus Routes. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many buses it takes, or -1
const buses = ({ list, source, target }) => { let reached = new Set([source]); for (let n = 0; n < 9; n++) { if (reached.has(target)) return n; reached = new Set([...reached, ...list.filter(route => route.some(stop => reached.has(stop))).flat()]); } return -1; };

visualizer('bus-routes', {
  opens: { boxes: { list: '[[1,2,7],[3,6,7],[2,9,4],[4,6,8]]', source: '1', target: '6' }, say: 'From stop 2, bus 2 goes to 9 4. It is bus number 2 on the way.', line: 'if (seen.add(next)) queue.add(next);', heading: 'numBusesToDestination([[1,2,7],[3,6,7],[2,9,4],[4,6,8]], 1, 6)', meter: ['5 of 8', '2 buses'] },
  tabs: { 'Stop by stop': '2 buses', 'Bus by bus': '2 buses', 'Never goes round': 'Wrong', 'Counts the stops': 'Wrong' },
  mistakes: { 'Never goes round': 'Bus 1 drives in a circle and also comes to 3 6, but this version leaves them out.', 'Counts the stops': 'From stop 2, bus 0 goes on to 7. This counts as bus number 2, but it is still the same bus.' },
  ends: {
    'Stop by stop': 'Done. 2 buses are enough to get from 1 to 6.',
    'Bus by bus': 'Done. 2 buses are enough to get from 1 to 6.',
    'Never goes round': 'Wrong answer: 3 buses. But 2 are enough to get from 1 to 6.',
    'Counts the stops': 'Wrong answer: 4 buses. But 2 are enough to get from 1 to 6.'
  },
  typed: [[{ list: '1 2 7; 3 6 7', source: '1', target: '6' }, { list: '[[1,2,7],[3,6,7]]', source: '1', target: '6' }], [{ list: '[[4,4,9]]' }, { list: '[[4,9]]', source: '1', target: '6' }]],
  refused: [
    ['list', '[[1,2],[]]', 'Bus 1 has no stops. Every bus needs at least one.'],
    ['list', '[[1,2,3,4,5,6,7,8]]', 'Bus 0 has 8 stops. Up to 7 fit in a row.'],
    ['list', '[]', 'Type 1 to 6 lists, like [[1,4],[2]]. This has 0.'],
    ['source', '0', '"0" won\'t work. Use a whole number from 1 to 99.'],
    ['target', 'x', '"x" won\'t work. Use a whole number from 1 to 99.']
  ],
  fills: {
    Random: ({ list }) => list.every(route => route.length > 1 && route.length < 5),
    'One chain': (values, n) => buses(values) === n,
    'No way': values => buses(values) === -1
  },
  size: ({ list }) => list.length,
  most: 6,
  longest: { list: [[81, 69, 68], [80, 68, 67, 75], [75, 70, 76, 71, 68], [71, 68, 67], [73, 72, 71, 69]], source: 81, target: 72 }
});

test('nobody needs a bus to stay where they are', async ({ page }) => {
  await type(page, { target: '1' });
  await expect(page.locator('#tabs small')).toHaveText(['0 buses', '0 buses', 'Right by luck', 'Right by luck']);
  await tab(page, 'Stop by stop').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Nobody needs a bus to stay at 1, so the answer is 0.');
  await tab(page, 'Never goes round').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nobody needs a bus to stay at 1, so the answer is 0.');
  await tab(page, 'Counts the stops').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: nobody needs a bus to stay at 1, so the answer is 0.');
});
