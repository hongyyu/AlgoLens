/* The input, the tabs and the numbers of Group Anagrams. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const KEYS = { sum: word => [...word].reduce((sum, c) => sum + c.charCodeAt(0) - 96, 0), set: word => [...new Set(word)].sort().join('') }, inOrder = word => [...word].sort().join('');
// two words that a mistake puts together, although they are not anagrams
const clash = (list, key) => list.some(a => list.some(b => key(a) === key(b) && inOrder(a) !== inOrder(b)));
visualizer('group-anagrams', {
  opens: { boxes: { list: 'eat cat tea sad act dads ate' }, say: 'aet is in the map, so tea joins the group of eat.', line: 'groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);', heading: 'strs = [eat, cat, tea, sad, act, dads, ate]', meter: ['3 of 7', '2 groups'] },
  tabs: { 'Sorted letters': '4 groups', 'Counted letters': '4 groups', 'Letters added up': '3 groups, wrong', 'Each letter once': '3 groups, wrong' },
  mistakes: { 'Letters added up': '24 is in the map, so sad joins the group of cat. But they are not anagrams.', 'Each letter once': 'ads is in the map, so dads joins the group of sad. But they are not anagrams.' },
  ends: {
    'Sorted letters': 'Done. There are 4 groups of anagrams.', 'Counted letters': 'Done. There are 4 groups of anagrams.', 'Letters added up': 'Wrong answer: cat and sad are in one group, but they are not anagrams.',
    'Each letter once': 'Wrong answer: sad and dads are in one group, but they are not anagrams.'
  },
  typed: [[{ list: '["eat","tea","tan","ate","nat","bat"]' }, { list: 'eat tea tan ate nat bat' }], [{ list: ' stop,  post ' }, { list: 'stop post' }]],
  refused: [
    ['list', '', 'Type 1 to 8 words. This has 0.'], ['list', 'a b c d e f g h i', 'Type 1 to 8 words. This has 9.'], ['list', 'eat Tea', '"Tea" won\'t work. Use small letters, up to 5 in a word.'], ['list', 'streams', '"streams" won\'t work. Use small letters, up to 5 in a word.']
  ],
  fills: {
    Random: () => true,
    'Same sum': ({ list }, n) => n < 2 || clash(list, KEYS.sum),                         // so adding the letters up is always wrong
    'Letters twice': ({ list }, n) => n < 2 || clash(list, KEYS.set)                     // and here a set is
  },
  most: 8,
  longest: { list: ['zebra', 'braze', 'aabbz', 'abbaz', 'aaabz', 'wxyyz', 'zzzzz', 'zabab'] }
});

test('one word is a group too, and both mistakes can be right by luck', async ({ page }) => {
  await type(page, { list: 'eat tea' });
  await expect(tab(page, 'Sorted letters').locator('small')).toHaveText('1 group');
  for (const [name, say] of [['Letters added up', 'Right by luck: no two words with other letters had the same sum.'], ['Each letter once', 'Right by luck: no two words had the same letters in other numbers.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
