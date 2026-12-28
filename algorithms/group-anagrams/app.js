/* What is special about the input and the tabs of Group Anagrams. The rest is in ../shared/inputs.js. */
const FAMILIES = ['eat tea ate', 'cat act', 'tan ant nat', 'bat tab', 'dog god', 'now own won', 'pot top opt', 'net ten', 'arm ram mar', 'map amp', 'star rats arts tars', 'stop post spot pots', 'east seat eats teas', 'name mean mane', 'pea ape', 'bus sub', 'low owl', 'team meat tame'].map(words => words.split(' '));
const SAME_SUM = [['sad', 'cat', 'act'], ['hat', 'lap', 'pal'], ['ham', 'pea', 'ape'], ['toe', 'sat'], ['bat', 'tab', 'sac']];              // the letters of all of these add up to one number
const TWICE = [['sad', 'dads'], ['boo', 'bob'], ['too', 'toot'], ['tent', 'net', 'ten'], ['add', 'dad', 'dada']];                             // and these have the same letters, but not equally often
const one = (pick, all) => all[pick(0, all.length - 1)];
// n words in any order: those that have to be there, and others that fill it up
function fill(pick, n, first, rest) {
  const words = first.slice(0, n);
  while (words.length < n) words.push(one(pick, one(pick, rest)));
  return { list: Array.from({ length: n }, () => words.splice(pick(0, words.length - 1), 1)[0]) };
}
// two of a family that show the mistake, if there is room for two
const pair = (pick, family, clash) => { const a = one(pick, family), others = family.filter(b => clash(a, b)); return [a, one(pick, others)]; };
page({
  keep: 'group-anagrams-visualizer',
  start: { kind: 'sorted', list: ['eat', 'cat', 'tea', 'sad', 'act', 'dads', 'ate'] },
  boxes: { list: wordList({ least: 1, most: 8, long: 5 }) },
  fills: {
    random(pick, n) { const some = Array.from({ length: Math.max(1, Math.ceil(n / 2)) }, () => one(pick, FAMILIES)); return fill(pick, n, [], some); },
    sum: (pick, n) => fill(pick, n, pair(pick, one(pick, SAME_SUM), (a, b) => !anagrams(a, b)), [one(pick, FAMILIES), one(pick, FAMILIES)]),
    twice: (pick, n) => fill(pick, n, pair(pick, one(pick, TWICE), (a, b) => !anagrams(a, b)), [one(pick, FAMILIES), one(pick, FAMILIES)])
  },
  size: ({ list }) => list.length,
  run: trace,
  tab: ({ kind, answer, right }) => kind === 'sum' || kind === 'set' ? right ? 'Right by luck' : `${count(answer.length, 'group')}, wrong` : count(answer.length, 'group'),
  readout: (s, { list }) => [`strs = [${list.join(', ')}]`, s.done, list.length, s.size, s.size === 1 ? 'group' : 'groups'],
  words: { key: 'greater', s: 'greater', groups: 'less' },
  midway({ steps }) {                                 // the mistake, or the first word that joins a group
    const bad = steps.findIndex(s => s.bad), joins = steps.findIndex(s => s.lines[0] === 'add' && s.say.includes('joins'));
    return bad >= 0 ? bad : joins >= 0 ? joins : Math.min(2, steps.length - 1);
  }
});
