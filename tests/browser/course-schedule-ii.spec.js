/* The input, the tabs and the numbers of Course Schedule II. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many courses can be taken before all that are left wait for each other
const possible = ({ n, links }) => { const taken = new Set; for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (links.every(([a, b]) => a !== i || taken.has(b))) taken.add(i); return taken.size; };

visualizer('course-schedule-ii', {
  opens: { boxes: { n: '6', links: '[[1,0],[3,0],[2,1],[3,2],[4,3],[5,2]]' }, say: '2 goes to place 2. 3 and 5 need nothing more and join the queue.', line: 'order[taken++] = course;', heading: 'findOrder(6, [[1,0],[3,0],[2,1],[3,2],[4,3],[5,2]])', meter: ['3 of 6', '3 courses'] },
  tabs: { 'With a queue': '0 1 2 3 5 4', 'With recursion': '0 1 2 5 3 4', 'Does not wait': 'Wrong', 'Not turned round': 'Wrong' },
  mistakes: { 'Does not wait': '3 goes to place 2. But it also needs 2, which was not taken yet.', 'Not turned round': '4 goes to place 0. But it needs 3, and that comes only after it.' },
  ends: {
    'With a queue': 'Done. In this order, every course comes after all that it needs.',
    'With recursion': 'Done. In this order, every course comes after all that it needs.',
    'Does not wait': 'Wrong answer: 3 comes before 2, but it needs 2 first.',
    'Not turned round': 'Wrong answer: 4 comes before 3, but it needs 3 first.'
  },
  typed: [[{ n: '2', links: '1 0' }, { n: '2', links: '[[1,0]]' }], [{ links: '[[1,0],[1,0],[0,1],[1,1]]' }, { n: '2', links: '[[1,0],[0,1]]' }]],
  refused: [
    ['n', '9', '"9" won\'t work. Use a whole number from 1 to 8.'],
    ['n', '3', 'There is no course 5. With 3 courses, they go from 0 to 2.'],
    ['links', '[[1]]', 'Every pair needs two numbers, like [1,0].'],
    ['links', '[[6,0]]', 'There is no course 6. With 6 courses, they go from 0 to 5.'],
    ['links', '[[8,0]]', '"8" won\'t work. Use whole numbers from 0 to 7.']
  ],
  fills: {
    Random: (values, n) => possible(values) === n,
    'With a circle': (values, n) => possible(values) < n,
    'In a line': (values, n) => possible(values) === n && values.links.length === n - 1 && new Set(values.links.map(([a]) => a)).size === n - 1
  },
  size: ({ n }) => n,
  least: 2, most: 8,
  longest: { n: 6, links: [[4, 1], [4, 3], [0, 4], [1, 3], [5, 1], [0, 1], [4, 2]] }
});

test('with two courses that need each other, there is no order', async ({ page }) => {
  await type(page, { links: '[[1,0],[0,1],[2,1]]' });
  await expect(page.locator('#tabs small')).toHaveText(['No order', 'No order', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. These arrows lead round in a circle, so no order is possible.');
  await tab(page, 'Does not wait').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: these arrows lead round in a circle, so no order is possible.');
  await tab(page, 'Not turned round').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: these arrows lead round in a circle, so no order is possible.');
});
