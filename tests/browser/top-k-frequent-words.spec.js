/* The input, the tabs and the numbers of Top K Frequent Words. What every such page has to do is in visualizer.js. */
import { expect, test } from './site.js';
import { tab, type, visualizer } from './visualizer.js';

const counts = list => [...new Set(list)].map(word => list.filter(other => other === word).length).sort((a, b) => b - a);
visualizer('top-k-frequent-words', {
  opens: { boxes: { list: 'cow ant pig dog cow ant cow pig ant cow dog', k: '3' }, say: 'One too many, so the top leaves: pig, as frequent as dog but later in the alphabet.', line: 'if (heap.size() > k) heap.poll();',
    heading: 'words = [cow, ant, pig, dog, cow, ant, cow, pig, ant, cow, dog], k = 3', meter: ['4 of 4', '3 in the heap'] },
  tabs: { 'Heap of k': '4 at most in the heap', 'Sort them all': 'All 4 are sorted', 'Alphabet turned round': 'Wrong', 'Least frequent first': 'Wrong' },
  mistakes: { 'Alphabet turned round': 'One too many, so the top leaves. But dog comes before pig, which is as frequent.', 'Least frequent first': 'The least frequent of them comes out first, and dog stays in front.' },
  ends: { 'Heap of k': 'Done. These 3 words are there most often.', 'Sort them all': 'Done. The first 3 words are the answer.', 'Alphabet turned round': 'Wrong answer: dog should be there, not pig. It comes first in the alphabet.', 'Least frequent first': 'Wrong answer: these are the right words, but cow should come first.' },
  typed: [
    [{ list: '["i","love","leetcode","i","love","coding"]', k: '2' }, { list: 'i love leetcode i love coding', k: '2' }],
    [{ list: 'the day is sunny the the the sunny is is', k: '4' }, { list: 'the day is sunny the the the sunny is is', k: '4' }]
  ],
  refused: [
    ['list', '', 'Type 1 to 14 words. This has 0.'], ['list', 'Cow', '"Cow" won\'t work. Use small letters, up to 8 in a word.'], ['list', 'elephants', '"elephants" won\'t work. Use small letters, up to 8 in a word.'],
    ['k', '5', 'k can be at most 4, because there are 4 different words.'], ['k', '6', '"6" won\'t work. Use a whole number from 1 to 5.']
  ],
  fills: {
    Random: () => true,
    'Tie for last place': ({ list, k }, n) => n <= k || counts(list)[k - 1] === counts(list)[k],                         // so the alphabet decides
    'Each one once': ({ list }) => Math.max(...counts(list)) === 1
  },
  most: 14,
  longest: { list: ['zebrazeb', 'practice', 'leetcode', 'elephant', 'zebrazeb', 'practice', 'leetcode', 'elephant', 'squirrel', 'dolphins', 'starfish', 'dogfight', 'aardvark', 'squirrel'], k: 2 }
});

test('one word has no order, and a tie that does not matter is no mistake', async ({ page }) => {
  await type(page, { list: 'a b b', k: '1' });
  for (const [name, say] of [['Alphabet turned round', 'Right by luck: no two words were equally frequent where it matters.'], ['Least frequent first', 'Right by luck: one word has no order.']]) {
    await expect(tab(page, name).locator('small')).toHaveText('Right by luck');
    await tab(page, name).click();
    await page.keyboard.press('End');
    await expect(page.locator('#say'), name).toHaveText(say);
  }
});
