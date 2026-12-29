/* Word Ladder without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { pageTests } from './page.js';

const site = visualizer('word-ladder', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(127), pick = (a, b) => a + Math.floor(random() * (b - a + 1)), any = (long, letters) => Array.from({ length: long }, () => letters[pick(0, letters.length - 1)]).join('');
const inputs = [['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']], ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']], ['ab', 'ac', ['ac']], ['cat', 'dog', ['cat', 'dog', 'cot', 'cog']], ['aaa', 'bbb', ['aab', 'abb', 'bbb', 'baa', 'bba']]]
  .concat(Array.from({ length: 240 }, (_, i) => {
    const long = 2 + i % 3, letters = ['abc', 'ab', 'abcd'][i % 3], words = new Set;
    for (let k = 0; k < 60 && words.size < 3 + i % 8; k++) words.add(any(long, letters));
    const [begin, end, ...rest] = words;
    return [begin, end || 'z'.repeat(long), [...rest, ...i % 6 ? [end || 'z'.repeat(long)] : [], ...i % 4 ? [] : [begin]].slice(0, 9)];
  })).filter(([begin, end, list]) => begin !== end && list.length).map(([begin, end, list]) => ({ begin, end, list }));
// goes on from all words that a ladder of so many words can reach, until there are no new ones
function shortest({ begin, end, list }) {
  const close = (a, b) => [...a].filter((c, i) => c !== b[i]).length === 1;
  let reached = [begin];
  for (let words = 2; words < 12; words++) { reached = list.filter(word => reached.includes(word) || reached.some(other => close(word, other))); if (reached.includes(end)) return words; }
  return 0;
}

pageTests(site, {
  inputs, want: shortest, solutions: ['queue', 'both'], mistakes: { deep: 50, count: 120 },
  java: { answer: 'static String answer(String line) { String[] part = line.split("/"); return "" + new Solution().ladderLength(part[0], part[1], Arrays.asList(part[2].split(","))); }', line: ({ begin, end, list }) => `${begin}/${end}/${list}` }
});

test('the ladder at the end is a real one, and from both ends no more words are visited on the whole', () => {
  let one = 0, two = 0;
  for (const input of inputs) for (const kind of ['queue', 'both', 'deep']) {
    const run = trace(kind, input), ids = run.steps.at(-1).ids, about = `${kind} on ${JSON.stringify(input)}`;
    if (kind === 'queue') one += run.seen; if (kind === 'both') two += run.seen;
    if (!run.answer) continue;
    const ladder = ids.map(id => run.blocks[id].marks[0]);
    assert.deepEqual([ladder.length, ladder[0], ladder.at(-1)], [run.answer, input.begin, input.end], about);
    ladder.slice(1).forEach((word, i) => assert.ok(input.list.includes(word) && [...word].filter((c, k) => c !== ladder[i][k]).length === 1, about));
  }
  assert.ok(two < one, `${two} and ${one}`);
});
