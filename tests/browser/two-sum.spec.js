/* The input, the tabs and the numbers of Two Sum. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const range = 'Use whole numbers from -99 to 99.', pairs = ({ list, target }) => list.flatMap((a, i) => list.flatMap((b, j) => i < j && a + b === target ? [[i, j]] : [])), halves = ({ list, target }) => list.filter(v => v * 2 === target).length;
visualizer('two-sum', {
  opens: { boxes: { list: '[1,5,8,4,2,11]', target: '10' }, say: '2 needs 10 - 2 = 8. That is in the map, with the place 2.', line: 'if (seen.containsKey(need)) {', heading: 'nums = [1,5,8,4,2,11], target = 10', meter: ['5 of 6', '5 looks'] },
  tabs: { 'Hash map': '[2, 4]', 'Sorted, two pointers': '[4, 2]', 'Finds itself': '[1, 1], wrong', 'Places lost': '[1, 4], wrong' },
  mistakes: { 'Finds itself': '5 needs 10 - 5 = 5. That is in the map, but it is the number itself.', 'Places lost': '2 + 8 = 10. But 1 and 4 are their places after sorting. Before, it was 4 and 2.' },
  ends: { 'Hash map': 'Done. The places 2 and 4 make 10.', 'Sorted, two pointers': 'Done. The places 4 and 2 make 10.', 'Finds itself': 'Wrong answer: [1, 1] is one number twice. It should be [2, 4].', 'Places lost': 'Wrong answer: [1, 4]. It should be [2, 4].' },
  typed: [[{ list: '3 2 4', target: '6' }, { list: '[3,2,4]', target: '6' }], [{ list: ' [2, 7, 11, 15] ', target: ' -9 ' }, { list: '[2,7,11,15]', target: '-9' }]],
  refused: [
    ['list', '', 'Type 2 to 12 numbers. This list has 0.'], ['list', '5', 'Type 2 to 12 numbers. This list has 1.'], ['list', '1 100', `"100" won't work. ${range}`],
    ['target', '', '"" won\'t work. Use a whole number from -198 to 198.'], ['target', '199', '"199" won\'t work. Use a whole number from -198 to 198.']
  ],
  fills: {
    Random: values => pairs(values).length > 0,
    'Same number twice': values => pairs(values).length === 1 && halves(values) === 2,
    'Half the target': (values, n) => pairs(values).length === 1 && (n < 3 || halves(values) === 1 && values.list.indexOf(values.target / 2) < pairs(values)[0][0])            // so a number that can find itself is always wrong
  },
  least: 2, most: 12,
  longest: { list: [-98, -99, -95, -97, -95, 96, -94, 99, -96, -93, 98, 97], target: -189 }
});

test('no pair at all is an answer too, and both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: '1 2 3', target: '9' });
  await expect(tab(page, 'Hash map').locator('small')).toHaveText('No pair');
  await page.keyboard.press('End');
  await expect(page.locator('#say')).toHaveText('Done. No two numbers make 9.');
  await type(page, { list: '2 7 11 15', target: '9' });
  for (const [name, say] of [['Finds itself', 'Right by luck: nothing before was half of the target. The places 0 and 1 make 9.'], ['Places lost', 'Right by luck: sorting did not move these two. The places 0 and 1 make 9.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
