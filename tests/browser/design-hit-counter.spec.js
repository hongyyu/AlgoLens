/* The input, the tabs and the numbers of Design Hit Counter. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use a whole number from 1 to 9999.', names = list => list.map(([name]) => name).join(' '), times = list => list.map(([, t]) => t);
visualizer('design-hit-counter', {
  opens: { boxes: { list: 'hit(1) hit(2) hit(3) getHits(4) hit(300) getHits(300) getHits(301)' }, say: '301 - 300 = 1. The hit in front, 1, is just too old.', line: 'while (!hits.isEmpty() && hits.peek() <= timestamp - 300) {', heading: 'getHits(301)', meter: ['6 of 7', '4 hits'] },
  tabs: { Queue: 'Up to 4 hits kept', '300 buckets': 'Always 300 buckets', 'One second late': 'Wrong' },
  mistakes: { 'One second late': 'The answer is 4, but the hit at 1 is exactly 300 seconds old and should not count.' },
  ends: {
    Queue: 'Done. Every hit went into the queue once, and left it once at most.', '300 buckets': 'Done. The memory stays the same, however many hits there are.',
    'One second late': '1 answer is wrong: hits that are exactly 300 seconds old were counted.'
  },
  typed: [
    [{ list: 'hit 5, hit 5, gethits 304' }, { list: 'hit(5) hit(5) getHits(304)' }],
    [{ list: '["HitCounter","hit","hit","getHits"] [[],[1],[2],[4]]' }, { list: 'hit(1) hit(2) getHits(4)' }]      // copied from LeetCode
  ],
  refused: [
    ['list', '', 'Type 1 to 14 calls. This list has 0.'], ['list', 'hit(1) '.repeat(15), 'Type 1 to 14 calls. This list has 15.'], ['list', 'hits(1)', '"hits" is not a call here. Use hit or getHits.'], ['list', 'hit(1) getHits()', 'getHits needs a number, like getHits(3).'],
    ['list', 'hit(0)', `"0" won't work. ${range}`], ['list', 'hit(10000)', `"10000" won't work. ${range}`], ['list', 'hit(5) hit(9) getHits(8)', 'Time cannot go back: getHits(8) comes after hit(9).']
  ],
  fills: {
    Random: () => true,
    'Many at once': ({ list }, n) => names(list) === [...Array(n - 1).fill('hit'), 'getHits'].join(' ') && times(list).at(-1) - times(list)[0] < 10,
    'Just too old': ({ list }, n) => n === 1 || times(list)[Math.ceil(n / 2)] - times(list)[0] === 300 && names(list).startsWith('hit ') && names(list).endsWith(' getHits')      // so the mistake is always wrong, unless there is only one call
  },
  most: 14,
  longest: { list: [['hit', 9000], ['hit', 9001], ['getHits', 9002], ['hit', 9100], ['hit', 9300], ['hit', 9300], ['getHits', 9300], ['getHits', 9400], ['hit', 9600], ['hit', 9900], ['getHits', 9900]] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { list: 'hit(1) getHits(300) getHits(302)' });
  await expect(tab(page, 'One second late').locator('small')).toHaveText('Right by luck');
  await tab(page, 'One second late').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no hit was exactly 300 seconds old.');
});

test('a bucket is used again after 300 seconds', async ({ page }) => {
  await type(page, { list: 'hit(5) hit(5) hit(305) getHits(306)' });
  await tab(page, '300 buckets').click();
  await goTo(page, 0);
  for (const say of ['5 % 300 is 5, so the hit goes into bucket 5.', '5 % 300 is 5. That bucket has this second already, so its hits go up to 2.',
    '305 % 300 is 5. That bucket was from 5, which is too old now, so it starts again.', 'Buckets with a time after 306 - 300 = 6 count: 1.']) {
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#say')).toHaveText(say);
  }
});
