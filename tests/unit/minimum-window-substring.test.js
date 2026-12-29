/* Minimum Window Substring without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('minimum-window-substring', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(76), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), text = (n, from) => Array.from({ length: n }, () => from[whole(0, from.length - 1)]).join('');
const inputs = [['ADOBECODEBANC', 'ABC'], ['a', 'a'], ['a', 'aa'], ['ABDDBADBA', 'AAB'], ['ABC', 'X'], ['AAAAAAAAAAAAAA', 'AAAAA'], ['BBAC', 'ABC'], ...Array.from({ length: 220 }, (_, i) => [text(1 + i % 14, 'ABCDE'.slice(0, 2 + i % 4)), text(1 + i % 5, 'ABCDE'.slice(0, 1 + i % 4))])].map(([s, t]) => ({ s, t }));
const many = (s, c) => s.split(c).length - 1, covers = (s, t) => [...t].every(c => many(s, c) >= many(t, c));
const shortest = ({ s, t }) => { let best = null; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (covers(s.slice(i, j), t) && (!best || j - i < best.length)) best = s.slice(i, j); return best || ''; };

pageTests(site, {
  inputs, accepts: (input, answer) => { const want = shortest(input); return answer === want || !!want && answer.length === want.length && covers(answer, input.t); }, solutions: ['window', 'places'], mistakes: { once: 60, shrink: 15 }, counts: ['moves'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(" "); return "\\"" + new Solution().minWindow(part[0], part[1]) + "\\""; }', line: ({ s, t }) => `${s} ${t}` }
});

test('the sheet in front says how many of each letter are still needed', () => {
  for (const { s, t } of inputs) for (const kind of ['window', 'places', 'shrink']) {
    const run = trace(kind, { s, t }), names = [...new Set(t)];
    for (const step of run.steps.slice(1, -1)) {
      const { tags } = step, [left, right] = ['left', 'right'].map(name => tags.find(tag => tag.name === name)?.cell[1]), window = left === undefined || right === undefined || left > right ? '' : s.slice(left, right + 1), about = `step ${step.i}, ${kind} on ${s}, ${t}`;
      const known = standing(run, step, 1), needed = names.map(c => many(t, c) - many(window, c));
      assert.deepEqual(known, [...names, ...needed], about);
      const lanes = step.at.filter(place => !place.gone && place.sheet === 1 && place.row === 1).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]);
      assert.deepEqual(lanes, needed.map(v => v > 0 ? 'greater' : 'less'), about);
    }
  }
});

test('in the end a shortest window is blue, if there is one', () => {
  for (const { s, t } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const blue = trace(kind, { s, t }).steps.at(-1).at.slice(0, s.length).flatMap(({ lane }, i) => LANE[lane] === 'less' ? i : []), want = shortest({ s, t });
    assert.equal(blue.length, want.length, `${kind} on ${s}, ${t}`);
    if (want) assert.ok(blue.every((i, k) => i === blue[0] + k) && covers(s.slice(blue[0], blue.at(-1) + 1), t), `${kind} on ${s}, ${t}`);
  }
});
