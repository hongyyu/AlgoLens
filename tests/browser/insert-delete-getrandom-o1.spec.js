/* The input, the tabs and the numbers of Insert Delete GetRandom O(1). What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const text = 'insert(4) insert(7) insert(2) remove(4) getRandom() insert(9) remove(9) insert(9) remove(2) getRandom()';
visualizer('insert-delete-getrandom-o1', {
  opens: { boxes: { list: text }, say: '2 goes into the hole, and the map notes its new place, 0. All the others can stay.', line: 'nums.set(hole, last);', heading: 'remove(4)', meter: ['3 of 10', '5 looks'] },
  tabs: { 'List and map': '12 looks or moves', 'List only': '23 looks or moves', 'Map not updated': 'Wrong', 'Last one comes back': 'Wrong' },
  mistakes: { 'Map not updated': '2 goes into the hole. But the map still says 2 for it.', 'Last one comes back': 'So it can just go. But then the map gets 9 back, with the place 2.' },
  ends: {
    'List and map': 'Done. Every call took the same short time, however many numbers there are.', 'List only': 'Done. With more numbers, insert and remove would take longer and longer.',
    'Map not updated': '1 answer is wrong, because the map was wrong about a place.', 'Last one comes back': '1 answer is wrong, because the map had a number that was gone.'
  },
  typed: [
    [{ list: 'insert 5, insert 5, getRandom' }, { list: 'insert(5) insert(5) getRandom()' }],
    [{ list: '["RandomizedSet","insert","remove","insert","getRandom","remove","insert","getRandom"]\n[[],[1],[2],[2],[],[1],[2],[]]' }, { list: 'insert(1) remove(2) insert(2) getRandom() remove(1) insert(2) getRandom()' }]
  ],
  refused: [
    ['list', '', 'Type 1 to 14 calls. This list has 0.'], ['list', 'getRandom()', 'getRandom comes when the set is empty. Insert a number before it.'],
    ['list', 'insert(1) remove(1) getRandom()', 'getRandom comes when the set is empty. Insert a number before it.'], ['list', 'insert', 'insert needs a number, like insert(3).'],
    ['list', 'add(3)', '"add" is not a call here. Use insert, remove or getRandom.'], ['list', 'insert(1000)', '"1000" won\'t work. Use a whole number from -99 to 999.']
  ],
  fills: {
    Random: () => true,
    'Remove the first': ({ list }, n) => n < 5 || list[0][0] === 'insert' && list[3][0] === 'remove' && list[3][1] === list[0][1],
    'Remove the last': ({ list }, n) => n < 4 || list[2][0] === 'remove' && list[2][1] === list[1][1] && list[3].join() === list[1].join()
  },
  size: ({ list }) => list.length,
  most: 14,
  longest: { list: [['insert', 990], ['insert', 991], ['insert', 992], ['remove', 990], ['remove', 992], ['insert', 992], ['getRandom'], ['insert', 991], ['remove', 991], ['remove', 991], ['insert', 991], ['getRandom'], ['remove', 995], ['getRandom']] }
});

test('a place in the map that is gone from the list stops Java with an error', async ({ page }) => {
  await type(page, { list: 'insert(1) insert(2) remove(1) remove(2)' });
  await expect(tab(page, 'List and map').locator('small')).toHaveText(/ looks or moves$/);
  await tab(page, 'Map not updated').click();
  await expect(tab(page, 'Map not updated').locator('small')).toHaveText('Error');
  await expect(page.locator('#lines em.equal')).toHaveText(/^\/\/ Mistake: /);
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toContainText('error');
});
