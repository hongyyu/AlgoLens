/* Alien Dictionary without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('alien-dictionary', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(269), pick = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [['wrt', 'wrf', 'er', 'ett', 'rftt'], ['z', 'x'], ['z', 'x', 'z'], ['wrt', 'wrf', 'ert', 'etw', 'rfk'], ['abc', 'ab'], ['ab', 'abc'], ['z'], ['z', 'z'], ['ac', 'ab', 'zc', 'zb']]
  .concat(Array.from({ length: 260 }, (_, i) => {
    const alphabet = [...'bdfhkmpz'].map(c => [random(), c]).sort(([a], [b]) => a - b).map(([, c]) => c).slice(0, 2 + i % 7), words = Array.from({ length: 1 + i % 7 }, () => Array.from({ length: pick(1, 4) }, () => alphabet[pick(0, alphabet.length - 1)]).join(''));
    const key = word => [...word].map(c => alphabet.indexOf(c)).join('');
    return i % 5 ? words.sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) : words;
  })).map(list => ({ list }));
// sorts the words with this alphabet and looks if anything moves. Without one, it takes letters away that nothing has to come before
function accepts({ list }, answer) {
  const letters = new Set(list.join(''));
  const inOrder = (a, b, order) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return order.indexOf(a[i]) < order.indexOf(b[i]); return a.length <= b.length; };
  if (answer) return answer.length === letters.size && [...letters].every(c => answer.includes(c)) && list.every((word, i) => !i || inOrder(list[i - 1], word, answer));
  const rules = [];
  for (let k = 1; k < list.length; k++) { const [a, b] = [list[k - 1], list[k]], i = [...a].findIndex((c, i) => c !== b[i]); if (i >= b.length) return true; if (i >= 0) rules.push([a[i], b[i]]); }
  for (let more = true; more;) { more = false; for (const c of letters) if (!rules.some(([x, y]) => y === c && letters.has(x))) { letters.delete(c); more = true; } }
  return letters.size > 0;
}

pageTests(site, {
  inputs, accepts, solutions: ['queue', 'deep'], mistakes: { all: 60, alone: 80 },
  java: { answer: 'static String answer(String line) { return "\\"" + new Solution().alienOrder(line.split(",")) + "\\""; }', line: ({ list }) => list.join() }
});

test('at the end, the letters stand side by side in the order of the answer', () => {
  for (const input of inputs) for (const kind of ['queue', 'deep']) {
    const run = trace(kind, input);
    if (run.answer) assert.equal(standing(run, run.steps.at(-1), run.board.sheets.length - 1).join(''), run.answer, `${kind} on ${JSON.stringify(input)}`);
  }
});
