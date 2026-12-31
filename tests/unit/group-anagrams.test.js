/* Group Anagrams without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { barByBar, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('group-anagrams', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng, LANE } = site;
const kinds = Object.keys(KINDS), random = rng(49), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), some = (n, most) => Array.from({ length: n }, () => Array.from({ length: whole(1, 5) }, () => 'abcdez'[whole(0, most)]).join(''));
const inputs = ['eat tea tan ate nat bat', 'eat cat tea sad act dads ate', 'a', 'ad bc', 'boo bob', 'aa a aaa', 'same same', 'stop post spot pots tops opts stops a', 'zzzzz zzzzz', ...Array.from({ length: 160 }, (_, i) => some(1 + i % 8, 1 + i % 5).join(' '))].map(text => ({ list: text.split(' ') }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.list.join(' ')}`); };
const inOrder = word => [...word].sort().join('');
// the words in groups, in the order in which they came, if words with the same key go together
const groupsBy = (list, key) => { const groups = new Map; for (const word of list) groups.set(key(word), [...groups.get(key(word)) || [], word]); return [...groups.values()]; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

test('both solutions put anagrams together, and nothing else', () => {
  for (const kind of ['sorted', 'counts']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [groupsBy(list, inOrder), true, false], `${kind} on ${list}`);
  }
});

test('the mistakes put words together that have the same sum, or the same letters', () => {
  const KEY = { sum: word => [...word].reduce((sum, c) => sum + c.charCodeAt(0) - 96, 0), set: word => [...new Set(inOrder(word))].join('') };
  for (const kind of ['sum', 'set']) for (const { list } of inputs) {
    const { answer, right, steps } = trace(kind, { list }), want = groupsBy(list, KEY[kind]), fine = same(want, groupsBy(list, inOrder)), about = `${kind} on ${list}`;
    assert.deepEqual([answer, right, !!steps.at(-1).bad, steps.some(step => step.bad)], [want, fine, !fine, !fine], about);
    if (fine) continue;
    const [, a, b] = steps.at(-1).say.match(/: (\w+) and (\w+) are in one group/);
    assert.ok(inOrder(a) !== inOrder(b) && answer.some(group => group.includes(a) && group.includes(b)), `${a} and ${b}, ${about}`);
  }
});

test('every pile is a group, with its key in front', () => every((kind, { list }, run, about) => {
  const last = run.steps.at(-1), on = standing(run, last, 0), words = on.slice(0, list.length), keys = on.slice(list.length);
  assert.deepEqual(words, run.answer.flat(), about);
  assert.equal(keys.length, run.answer.length, about);
  assert.equal(new Set(keys).size, keys.length, about);
  if (kind === 'sorted') assert.deepEqual(keys, run.answer.map(([word]) => inOrder(word)), about);
  if (run.right) assert.ok(last.at.every(({ gone, sheet, row, lane }) => gone || sheet || row || LANE[lane] === 'less'), about);
}));

test('the key is made of the letters of the word', () => {
  for (const { list } of inputs) for (const kind of ['sorted', 'counts', 'sum']) {
    const run = trace(kind, { list });
    for (const [i, step] of run.steps.filter(step => step.lines.includes('made')).entries()) {
      const on = standing(run, step, 1), word = list[i];
      if (kind === 'sum') assert.deepEqual([on.slice(0, word.length).join(''), on.slice(word.length)], [word, [...word].map(c => c.charCodeAt(0) - 96)], `${kind} on ${list}`);
      else assert.equal(on.join(''), inOrder(word), `${kind} on ${list}`);
    }
  }
});

test('the player and the board can show every step, and the down arrow goes from bar to bar', () => every((kind, input, run, about) => {
  fitsTheBoard(run, listing(kind), site, about);
  barByBar(run, about);
}));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input])), byFirst = groups => [...groups].sort((a, b) => a.join() < b.join() ? -1 : 1);
  const got = runJava(programs, `public class Case { public static String run(String input) {
    return new Solution().groupAnagrams(input.split(",")).toString().replaceAll("([a-z]+)", "\\"$1\\"");
  } }`, cases.map(([kind, { list }]) => [kind, `${list}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(byFirst(got[i]), byFirst(trace(kind, input).answer), `${kind} on ${input.list}`));      // the groups can come in any order
});

const word = (k, pick) => Array.from({ length: k }, () => String.fromCharCode(pick(97, 122))).join('');
costTests(site, {
  inputs: { different: ({ n, k }, pick) => Array.from({ length: n }, () => word(k, pick)).join(' '), anagrams: ({ n, k }, pick) => { const one = word(k, pick); return Array.from({ length: n }, (_, i) => one.slice(i % k) + one.slice(0, i % k)).join(' '); } },
  sizes: [[64, 256], [128, 512], [512, 2048]].map(([n, k]) => ({ n, k })), times: 1,
  java: { answer: 'static void answer(String line) { new Solution().groupAnagrams(line.split(" ")); }' }
});
