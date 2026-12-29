/* Longest Substring with At Least K Repeating Characters without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('longest-substring-with-at-least-k-repeating-characters', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(395), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), many = (text, c) => text.split(c).length - 1;
const inputs = [['aaabb', 3], ['ababbc', 2], ['abadcccb', 2], ['a', 1], ['a', 2], ['abcdefghijkl', 2], ['aaaaaaaaaaaa', 9], ['ababcaddd', 3], ...Array.from({ length: 200 }, (_, i) => [Array.from({ length: 1 + i % 12 }, () => 'abcde'[whole(0, i % 5)]).join(''), 1 + i % 4])].map(([s, k]) => ({ s, k }));
const fits = (text, k) => [...text].every(c => many(text, c) >= k);
const longest = ({ s, k }) => { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (fits(s.slice(i, j), k)) best = Math.max(best, j - i); return best; };

pageTests(site, {
  inputs, want: longest, solutions: ['split', 'window'], mistakes: { once: 15, whole: 25 }, counts: ['work'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().longestSubstring(part[0], Integer.parseInt(part[1]))); }', line: ({ s, k }) => `${s} ${k}` }
});

test('the sheet in front counts the letters of the part that is looked at', () => {
  for (const { s, k } of inputs) for (const kind of ['split', 'window']) {
    const run = trace(kind, { s, k });
    for (const step of run.steps.slice(1, -1)) {
      const tray = step.trays[0]?.[0], part = tray ? s.slice(tray[1], tray[2]) : '', known = standing(run, step, 1), half = known.length / 2, about = `step ${step.i}, ${kind} on ${s}, ${k}`;
      assert.deepEqual(known.slice(0, half).map((c, i) => `${c}${known[half + i]}`).sort(), [...new Set(part)].map(c => `${c}${many(part, c)}`).sort(), about);
      const lanes = step.at.filter(place => !place.gone && place.sheet === 1 && place.row === 1).sort((a, b) => a.col - b.col).map(({ lane }) => LANE[lane]);
      assert.deepEqual(lanes, known.slice(half).map(v => v < k ? 'greater' : 'less'), about);
    }
  }
});

test('in the end a longest part is blue, if there is one', () => {
  for (const { s, k } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const blue = trace(kind, { s, k }).steps.at(-1).at.slice(0, s.length).flatMap(({ lane }, i) => LANE[lane] === 'less' ? i : []), want = longest({ s, k });
    assert.equal(blue.length, want, `${kind} on ${s}, ${k}`);
    if (want) assert.ok(blue.every((i, j) => i === blue[0] + j) && fits(s.slice(blue[0], blue.at(-1) + 1), k), `${kind} on ${s}, ${k}`);
  }
});
