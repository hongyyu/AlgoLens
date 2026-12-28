/* The input, the tabs and the numbers of First Unique Number. What every such page has to do is in visualizer.js. */
import { expect, goTo, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const added = list => list.flatMap(([name, x]) => name === 'add' ? x : []);
visualizer('first-unique-number', {
  opens: { boxes: { nums: '[2,3,5]', list: 'show() add(5) show() add(2) show() add(3) show()' }, say: '2 was in front, but it came twice, so it leaves the queue for good.', line: 'queue.poll();', heading: 'showFirstUnique()', meter: ['4 of 7', '6 times'] },
  tabs: { 'Queue and counts': 'Loop in show', 'Two sets': 'No loop', 'Answer taken out': 'Wrong' },
  mistakes: { 'Answer taken out': 'The answer is 2, but poll takes it out of the queue. The next call will not find it.' },
  ends: {
    'Queue and counts': 'Done. Each number goes into the queue once, and leaves it once at most.', 'Two sets': 'Done. Every call took the same short time, with no loop.',
    'Answer taken out': '2 answers are wrong, because looking at the first number also took it out.'
  },
  typed: [
    [{ nums: '', list: 'add 7, show' }, { nums: '[]', list: 'add(7) show()' }],
    [{ list: '["FirstUnique","showFirstUnique","add","showFirstUnique"] [[[7,7,7]],[],[3],[]]' }, { nums: '[7,7,7]', list: 'show() add(3) show()' }]      // copied from LeetCode, with what the constructor gets
  ],
  refused: [
    ['nums', '1 2 3 4 5 6', 'Type 0 to 5 numbers. This list has 6.'], ['nums', '0', '"0" won\'t work. Use whole numbers from 1 to 999.'], ['list', '', 'Type 1 to 12 calls. This list has 0.'],
    ['list', 'peek()', '"peek" is not a call here. Use add or show.'], ['list', 'add', 'add needs a number, like add(3).'], ['list', 'add(-1)', '"-1" won\'t work. Use a whole number from 1 to 999.']
  ],
  fills: {
    Random: () => true,
    'All come again': ({ nums, list }) => added(list).every((x, i) => x === nums[i % 5]) && new Set(nums).size === 5,
    'All different': ({ nums, list }) => new Set([...nums, ...added(list)]).size === nums.length + added(list).length
  },
  size: ({ list }) => list.length,
  most: 12,
  longest: { nums: [995, 998, 998], list: [['add', 996], ['show'], ['show'], ['show'], ['add', 994], ['add', 998], ['add', 998], ['add', 995], ['show']] }
});

test('the mistake can be right by luck', async ({ page }) => {
  await type(page, { nums: '1 2', list: 'show() add(1) show()' });
  await expect(tab(page, 'Answer taken out').locator('small')).toHaveText('Right by luck');
  await tab(page, 'Answer taken out').click();
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Right by luck: no call needed a number that was taken out.');
});

test('making the object is the first call in the heading and in the timeline', async ({ page }) => {
  await goTo(page, 1);
  await expect(page.locator('#callName')).toHaveText('FirstUnique([2, 3, 5])');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#callName')).toHaveText('showFirstUnique()');
  await expect(page.locator('#say')).toHaveText('2 is in front and came once, so it is the first unique number.');
});
