/* The input, the tabs and the numbers of Course Schedule. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

// how many courses can be taken before all that are left wait for each other
const possible = ({ n, links }) => { const taken = new Set; for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (links.every(([a, b]) => a !== i || taken.has(b))) taken.add(i); return taken.size; };

visualizer('course-schedule', {
  opens: { boxes: { n: '6', links: '[[1,0],[2,0],[3,1],[3,2],[4,3],[5,4]]' }, say: '2 is taken. 3 needs nothing more and joins the queue.', line: 'if (--needs[next] == 0) queue.add(next);', heading: 'canFinish(6, [[1,0],[2,0],[3,1],[3,2],[4,3],[5,4]])', meter: ['3 of 6', '4 arrows'] },
  tabs: { 'With a queue': 'true', 'With recursion': 'true', 'Seen is a circle': 'Wrong', 'Union find': 'Wrong' },
  mistakes: { 'Seen is a circle': '3 was seen before, and this version calls that a circle. But only a second way leads there.', 'Union find': '3 and 2 hang together already, which counts as a circle here. But the arrows do not lead back.' },
  ends: {
    'With a queue': 'Done. All 6 courses can be taken.',
    'With recursion': 'Done. The arrows never lead round in a circle, so all courses can be taken.',
    'Seen is a circle': 'Wrong answer: false. The arrows never lead round in a circle, so all courses can be taken.',
    'Union find': 'Wrong answer: false. The arrows never lead round in a circle, so all courses can be taken.'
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

test('two courses that need each other can never be taken', async ({ page }) => {
  await type(page, { links: '[[1,0],[0,1],[2,1]]' });
  await expect(page.locator('#tabs small')).toHaveText(['false', 'false', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Only 3 courses can be taken, because these arrows lead round in a circle.');
  await tab(page, 'Seen is a circle').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: there is a circle, so some courses can never be taken.');
  await tab(page, 'Union find').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: this ring of arrows is a circle, or there is another one.');
});
