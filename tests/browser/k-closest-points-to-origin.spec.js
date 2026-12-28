/* The input, the tabs and the numbers of K Closest Points to Origin. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const far = ([x, y]) => x * x + y * y, along = ([x, y]) => Math.abs(x) + Math.abs(y), closest = (list, k, dist) => [...list].sort((a, b) => dist(a) - dist(b)).slice(0, k).map(far).sort((a, b) => a - b).join();
visualizer('k-closest-points-to-origin', {
  opens: { boxes: { list: '[[1,3],[2,2],[3,0],[0,-2],[-3,-3],[-1,-3],[-1,0],[3,-2]]', k: '3' }, say: '4 points are one too many, so the top leaves: [1, 3], the farthest.', line: 'if (heap.size() > k) heap.poll();',
    heading: 'points = [[1,3],[2,2],[3,0],[0,-2],[-3,-3],[-1,-3],[-1,0],[3,-2]], k = 3', meter: ['4 of 8', '3 in the heap'] },
  tabs: { 'Heap of k': '4 at most in the heap', 'Sort them all': 'All 8 are sorted', 'Closest on top': 'Wrong', 'Adds x and y': 'Wrong' },
  mistakes: { 'Closest on top': '4 points are one too many, so the top leaves. But that is [0, -2], one of the 3 closest.', 'Adds x and y': '4 points are one too many, so the top leaves. But that is [2, 2], one of the 3 closest.' },
  ends: { 'Heap of k': 'Done. The 3 points in the heap are the closest.', 'Sort them all': 'Done. The first 3 are the closest.', 'Closest on top': 'Wrong answer: [-3, -3] is in the heap, but [-1, 0] is closer.', 'Adds x and y': 'Wrong answer: [3, 0] is in the heap, but [2, 2] is closer.' },
  typed: [[{ list: '[[1,3],[-2,2]]', k: '1' }, { list: '[[1,3],[-2,2]]', k: '1' }], [{ list: '3 3; 5 -1; -2 4', k: '2' }, { list: '[[3,3],[5,-1],[-2,4]]', k: '2' }]],
  refused: [
    ['list', '', 'Type 1 to 12 points. This has 0.'], ['list', '1 2 3', 'Every point needs two numbers, like [1,3].'], ['list', '[[6,1]]', '"6" won\'t work. Use whole numbers from -5 to 5.'], ['list', '1 1; 1 1', '[1, 1] is there twice. Use every point once.'],
    ['k', '7', '"7" won\'t work. Use a whole number from 1 to 6.'], ['k', '', '"" won\'t work. Use a whole number from 1 to 6.']
  ],
  fills: {
    Random: ({ list }) => new Set(list.map(String)).size === list.length,
    'Fools x + y': ({ list, k }, n) => k >= n || closest(list, k, far) !== closest(list, k, along),                       // so adding x and y is always wrong
    'Closest last': ({ list }) => list.every((p, i) => !i || far(list[i - 1]) >= far(p))
  },
  most: 12,
  longest: { list: [[-5, -4], [-4, -5], [-5, -5], [-4, -4], [-3, -5], [-5, -3], [-5, -2], [-2, -5], [-4, -3], [-3, -4], [-3, -3], [-2, -2]], k: 6 }
});

test('the plane grows with the points, and k goes down if there are fewer of them', async ({ page }) => {
  const columns = () => page.evaluate(() => run.board.sheets[0].cols);
  expect(await columns()).toBe(8);
  await type(page, { list: '5 5; 1 0' });
  await expect(page.locator('#k')).toHaveValue('2');
  expect(await columns()).toBe(12);
  await expect(tab(page, 'Closest on top').locator('small')).toHaveText('Right by luck');
  await type(page, { k: '3' });
  await expect(page.getByRole('alert')).toHaveText('k can be at most 2, because there are 2 points.');
});
