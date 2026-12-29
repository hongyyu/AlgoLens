/* The input, the tabs and the numbers of Random Pick with Weight. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const picks = 'Use a whole number from 1 to 8.';
visualizer('random-pick-with-weight', {
  opens: { boxes: { list: '[2,1,4,3]', picks: '4' }, say: 'The middle of 0 and 3 is 1. That part ends at 3.', line: 'int mid = low + (high - low) / 2;', heading: 'pickIndex()', meter: ['0 of 4', '1 step'] },
  tabs: { 'Search the sums': '8 rounds', 'Walk along': '12 steps', 'First spot too early': 'Wrong', 'Weights ignored': 'Wrong' },
  mistakes: { 'First spot too early': '2 is not less than 2, so high goes to 0. But the part ends right before spot 2.', 'Weights ignored': 'Every index has the same chance, 1 of 4. But index 2 should have 4 of 10.' },
  ends: {
    'Search the sums': 'Done. Even with many weights, every call takes just a few rounds.', 'Walk along': 'Done. With more weights, every call takes longer.',
    'First spot too early': '1 pick is wrong, because the first spot of a part was given to the one before it.', 'Weights ignored': 'Wrong: the weights made no difference.'
  },
  typed: [[{ list: '[1,3]', picks: '5' }, { list: '[1,3]', picks: '5' }], [{ list: '1', picks: '1' }, { list: '[1]', picks: '1' }]],
  refused: [['list', '', 'Type 1 to 7 numbers. This list has 0.'], ['list', '0 1', '"0" won\'t work. Use whole numbers from 1 to 9.'], ['list', '1 2 3 4 5 6 7 8', 'Type 1 to 7 numbers. This list has 8.'], ['picks', '0', `"0" won't work. ${picks}`], ['picks', '9', `"9" won't work. ${picks}`]],
  fills: {
    Random: () => true,
    'All equal': ({ list }) => new Set(list).size === 1,                                                                 // so ignoring the weights is right by luck
    'One heavy one': ({ list }) => list.filter(v => v >= 7).length === 1 && list.filter(v => v === 1).length === list.length - 1
  },
  size: ({ list }) => list.length,
  most: 7,
  longest: { list: [9, 8, 9, 7, 9, 8, 9], picks: 8 }
});

test('the random spots are the same when you come back to a step', async ({ page }) => {
  const spots = async () => { const seen = []; for (const at of await page.evaluate(() => run.steps.filter(s => s.lines[0] === 'spot').map(s => s.i))) { await page.locator('#scrub').fill(`${at}`); seen.push(await page.locator('#say').textContent()); } return seen; };
  const first = await spots();
  expect(first).toHaveLength(4);
  await tab(page, 'Walk along').click();
  expect(await spots()).toEqual(first);
  await page.reload();
  expect(await spots()).toEqual(first);
  await type(page, { list: '3 3 3' });
  await expect(tab(page, 'Weights ignored').locator('small')).toHaveText('Right by luck');
});
