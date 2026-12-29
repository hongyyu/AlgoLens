/* Longest Substring with At Most K Distinct Characters without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, windowShown } from './page.js';

const site = visualizer('longest-substring-with-at-most-k-distinct-characters', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(340), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), kinds = text => new Set(text).size;
const inputs = [['eceba', 2], ['aa', 1], ['abaccc', 2], ['a', 1], ['abc', 3], ['abc', 9], ['abcabcabc', 2], ...Array.from({ length: 240 }, (_, i) => [Array.from({ length: 1 + i % 14 }, () => 'abcdefg'[whole(0, i % 7)]).join(''), 1 + i % 4])].map(([s, k]) => ({ s, k }));
const longest = ({ s, k }) => { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (kinds(s.slice(i, j)) <= k) best = Math.max(best, j - i); return best; };

pageTests(site, {
  inputs, want: longest, solutions: ['window', 'last'], mistakes: { zero: 80, order: 8 }, counts: ['moves'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().lengthOfLongestSubstringKDistinct(part[0], Integer.parseInt(part[1]))); }', line: ({ s, k }) => `${s} ${k}` }
});

test('the window is blue, and the map knows the letters in it', () => {
  for (const { s, k } of inputs) for (const kind of ['window', 'last', 'zero', 'order']) {
    const run = trace(kind, { s, k }), about = `${kind} on ${s}, ${k}`;
    windowShown(run, site, { n: s.length }, about);
    if (kind === 'zero' || kind === 'order') continue;
    for (const step of run.steps) if (step.vars.loop) {
      const window = [...s.slice(+step.vars.start.match(/\d+/)[0], step.seen)], names = [...new Set(window)], known = standing(run, step, 1), half = known.length / 2;
      assert.deepEqual(known.slice(0, half).sort(), [...names].sort(), about);
      known.slice(0, half).forEach((c, i) => assert.equal(known[half + i], kind === 'window' ? window.filter(other => other === c).length : s.lastIndexOf(c, step.seen - 1), about));
      if (kind === 'last') assert.deepEqual(known.slice(half), known.slice(half).toSorted((a, b) => a - b), `the oldest is the first, ${about}`);
    }
  }
});

test('in the end a longest window is blue, in every version that comes to an end', () => {
  for (const { s, k } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const { steps, broken } = trace(kind, { s, k }), blue = steps.at(-1).at.slice(0, s.length).flatMap(({ lane }, i) => site.LANE[lane] === 'less' ? i : []);
    if (broken) continue;
    assert.equal(blue.length, longest({ s, k }), `${kind} on ${s}, ${k}`);
    assert.ok(blue.every((i, j) => i === blue[0] + j) && kinds(s.slice(blue[0], blue.at(-1) + 1)) <= k, `${kind} on ${s}, ${k}`);
  }
});
