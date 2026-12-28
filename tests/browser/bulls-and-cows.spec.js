/* The input, the tabs and the numbers of Bulls and Cows. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

visualizer('bulls-and-cows', {
  opens: { boxes: { secret: '1807321', guess: '7810112' }, say: '1 is 2× in the secret and 3× in the guess. The smaller count makes 2 cows.', line: 'cows += Math.min(inSecret[digit], inGuess[digit]);', heading: 'secret = "1807321", guess = "7810112"', meter: ['7 of 7', '3 cows'] },
  tabs: { 'Two counts': '1A5B', 'One pass': '1A5B', 'Just looks': '1A6B, wrong', 'Bulls are cows too': '1A6B, wrong' },
  mistakes: { 'Just looks': '1 is in the secret, so it is called a cow. But the secret has no 1 left for it.', 'Bulls are cows too': 'Both have 8 at place 1, so it is a bull. But it goes on the piles too, and becomes a cow.' },
  ends: { 'Two counts': 'Done. The hint is 1A5B: 1 bull and 5 cows.', 'One pass': 'Done. The hint is 1A5B: 1 bull and 5 cows.', 'Just looks': '1A6B is wrong. There are only 5 cows, so it should be 1A5B.', 'Bulls are cows too': '1A6B is wrong. There are only 5 cows, so it should be 1A5B.' },
  typed: [[{ secret: '1123', guess: '0111' }, { secret: '1123', guess: '0111' }], [{ secret: ' "0012" ', guess: '3 4 5 0' }, { secret: '0012', guess: '3450' }]],
  refused: [
    ['secret', '', 'Type 1 to 10 characters. This has 0.'], ['secret', '12345678901', 'Type 1 to 10 characters. This has 11.'], ['guess', '78101-2', '"-" won\'t work. Use only the digits 0 to 9.'],
    ['guess', '123', 'Both have to be equally long. The secret has 7 and the guess 3 digits.'], ['secret', '12', 'Both have to be equally long. The secret has 2 and the guess 7 digits.'], ['guess', '1', 'Both have to be equally long. The secret has 7 and the guess 1 digit.']
  ],
  fills: {
    Random: ({ secret, guess }) => secret.length === guess.length,
    'Wrong places': ({ secret, guess }) => [...secret].sort().join() === [...guess].sort().join(),
    'Few digits': ({ secret, guess }) => /^[012]+$/.test(secret + guess)
  },
  size: ({ secret }) => secret.length,
  most: 10,
  longest: { secret: '2939198111', guess: '4383282999' }
});

test('both mistakes can be right by luck', async ({ page }) => {
  await type(page, { secret: '123', guess: '234' });
  for (const [name, say] of [['Just looks', 'Right by luck: no digit was used twice, so the hint is 0A2B.'], ['Bulls are cows too', 'Right by luck: without a bull, nothing is counted twice. The hint is 0A2B.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('0A2B, right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
