/* The input, the tabs and the numbers of Design Tic-Tac-Toe. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const list = 'move(0, 0, 1) move(0, 1, 2) move(0, 2, 1) move(2, 2, 2) move(1, 1, 1) move(1, 0, 2) move(2, 0, 1)';
visualizer('design-tic-tac-toe', {
  opens: { boxes: { side: '3', list }, say: 'The other diagonal has reached 3. So it is full of X, and player 1 wins.', line: 'return wins ? player : 0;', heading: 'move(2, 0, 1)', meter: ['6 of 7', '20 looks'] },
  tabs: { Counters: 'No loop', 'Look along the lines': 'A loop for every move', 'Players mixed up': 'Wrong', 'One diagonal only': 'Wrong' },
  mistakes: { 'Players mixed up': 'Row 0 has 3, so move returns 1. But the marks are mixed.', 'One diagonal only': 'The other diagonal is full of X, but nobody counts it. So move returns 0.' },
  ends: {
    Counters: 'Done. Player 1 has won. Every move took the same short time, on a board of any size.', 'Look along the lines': 'Done. Player 1 has won. On a larger board, every move would take longer.',
    'Players mixed up': '3 answers are wrong, because the counters do not tell the players apart.', 'One diagonal only': '1 answer is wrong, because one diagonal has no counter.'
  },
  typed: [
    [{ side: '4', list: 'move 0 0 1, move 3 3 2' }, { side: '4', list: 'move(0, 0, 1) move(3, 3, 2)' }],
    [{ list: '["TicTacToe","move","move","move","move","move","move","move"]\n[[3],[0,0,1],[0,2,2],[2,2,1],[1,1,2],[2,0,1],[1,0,2],[2,1,1]]' }, { side: '3', list: 'move(0, 0, 1) move(0, 2, 2) move(2, 2, 1) move(1, 1, 2) move(2, 0, 1) move(1, 0, 2) move(2, 1, 1)' }]
  ],
  refused: [
    ['side', '', '"" won\'t work. Use a whole number from 2 to 5.'], ['side', '6', '"6" won\'t work. Use a whole number from 2 to 5.'], ['side', '2', 'move(0, 2, 1) is not on a board of 2 × 2. Its rows and columns go from 0 to 1.'],
    ['list', '', 'Type 1 to 12 calls. This list has 0.'], ['list', 'play(1)', '"play" is not a call here. Use move(0, 2, 1).'], ['list', 'move(0, 0)', 'move needs a row, a column and a player, like move(0, 2, 1).'],
    ['list', 'move(0, 0, 3)', '"3" won\'t work. Use a whole number from 1 to 2.'], ['list', 'move(3, 0, 1)', 'move(3, 0, 1) is not on a board of 3 × 3. Its rows and columns go from 0 to 2.'],
    ['list', 'move(0, 0, 1) move(0, 0, 2)', 'move(0, 0, 2) goes to a cell that has a mark already.'],
    ['list', 'move(0, 0, 1) move(1, 0, 2) move(0, 1, 1) move(1, 1, 2) move(0, 2, 1) move(1, 2, 2)', 'move(0, 2, 1) wins, so the game is over. Take out what comes after it.']
  ],
  fills: {
    Random: () => true,
    'Full, but mixed': ({ side, list }, n) => n < side || list.slice(0, side).every(([, r]) => r === list[0][1]),                       // a row with marks of both players
    'Other diagonal': ({ side, list }, n) => n < 5 || (([, r, c, player]) => r + c === side - 1 && list.filter(([, a, b, p]) => a + b === side - 1 && p === player).length === side)(list.at(-1))
  },
  size: ({ list }) => list.length,
  most: 12,
  longest: { side: 4, list: [[0, 0, 1], [3, 0, 2], [1, 2, 1], [3, 2, 2], [0, 3, 1], [1, 3, 2], [2, 2, 1], [0, 1, 2], [2, 1, 1], [1, 1, 2], [2, 0, 1], [0, 2, 2]].map(move => ['move', ...move]) }
});

test('player 2 can win too, and both mistakes can be right by luck', async ({ page }) => {
  await type(page, { side: '2', list: 'move(0, 0, 2) move(0, 1, 2)' });
  await expect(page.locator('#say')).toHaveText('Every row, every column and both diagonals have a counter. A move changes those it is on.');
  await expect(page.locator('#tabs small')).toHaveText(['No loop', 'A loop for every move', 'Right by luck', 'Right by luck']);
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. Player 2 has won. Every move took the same short time, on a board of any size.');
});
