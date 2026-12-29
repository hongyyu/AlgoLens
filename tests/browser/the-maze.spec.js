/* The input, the tabs and the numbers of The Maze. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const onFloor = ({ rows, start, destination }) => rows[start[0]][start[1]] === '0' && rows[destination[0]][destination[1]] === '0' && start.join() !== destination.join();

visualizer('the-maze', {
  opens: { boxes: { rows: '00100 00000 00010 11011 00000', start: '0,4', destination: '3,2' }, say: 'From (1, 3), the ball can get to 2 new stops: (1, 4) (1, 0).', line: 'queue.add(new int[] { r, c });', heading: 'hasPath(5 × 5, [0,4], [3,2])', meter: ['4 of 6', '6 stops'] },
  tabs: { 'With a queue': 'false', 'With recursion': 'false', 'Stops anywhere': 'Wrong', 'Rolling past is enough': 'Wrong' },
  mistakes: { 'Stops anywhere': 'This version lets the ball stop at (1, 1). But nothing is in its way there, so it rolls on.', 'Rolling past is enough': 'The ball rolls down from (2, 2) and past the goal. For this version, that is enough.' },
  ends: {
    'With a queue': 'Done. The ball can never stop at the goal.',
    'With recursion': 'Done. The ball can never stop at the goal.',
    'Stops anywhere': 'Wrong answer: true. But the ball can never stop at the goal.',
    'Rolling past is enough': 'Wrong answer: true. But the ball can never stop at the goal.'
  },
  typed: [[{ rows: '[[0,0,1],[0,0,0]]', start: '0,0', destination: '1,2' }, { rows: '001 000', start: '0,0', destination: '1,2' }], [{ start: '[1, 1]' }, { rows: '001 000', start: '1,1', destination: '1,2' }]],
  refused: [
    ['rows', '', 'Type 1 to 6 rows with a space between them. This has 0.'],
    ['rows', '00200', '"2" won\'t work. Use only 0 for the floor and 1 for a wall.'],
    ['start', '0', 'Type 2 numbers. This has 1.'],
    ['start', '0,2', 'There is a wall at (0, 2). The start has to be on the floor.'],
    ['destination', '5,0', 'The goal has to be in the maze. Its rows go from 0 to 4, and its columns from 0 to 4.'],
    ['rows', '00001 00000 00000 00000 00000', 'There is a wall at (0, 4). The start has to be on the floor.']
  ],
  fills: {
    Random: onFloor,
    'Few walls': onFloor,
    Winding: ({ start, rows, destination }) => start.join() === '0,0' && destination[0] === rows.length - 1
  },
  size: ({ rows }) => rows.length,
  most: 6,
  longest: { rows: ['0', '0', '0', '0', '0'], start: [1, 0], destination: [2, 0] }
});

test('when the ball starts at the goal, it does not have to roll', async ({ page }) => {
  await type(page, { destination: '0,4' });
  await expect(page.locator('#tabs small')).toHaveText(['true', 'true', 'Right by luck', 'Right by luck']);
  await tab(page, 'With a queue').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. The ball can stop at the goal.');
  await tab(page, 'Stops anywhere').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the ball can stop at the goal.');
  await tab(page, 'Rolling past is enough').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: the ball can stop at the goal.');
});
