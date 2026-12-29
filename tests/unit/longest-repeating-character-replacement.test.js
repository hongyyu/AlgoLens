/* Longest Repeating Character Replacement without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests } from './page.js';

const site = visualizer('longest-repeating-character-replacement', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(424), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), most = text => Math.max(0, ...[...new Set(text)].map(c => text.split(c).length - 1));
const inputs = [['ABAB', 2], ['AABABBA', 1], ['ABBCCCA', 2], ['A', 1], ['AAAA', 1], ['ABCDEFGHIJKL', 3], ['BBAAAA', 1], ...Array.from({ length: 200 }, (_, i) => [Array.from({ length: 1 + i % 12 }, () => 'ABCDE'[whole(0, i % 5)]).join(''), 1 + i % 4])].map(([s, k]) => ({ s, k }));
const longest = ({ s, k }) => { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (j - i - most(s.slice(i, j)) <= k) best = Math.max(best, j - i); return best; };

pageTests(site, {
  inputs, want: longest, solutions: ['window', 'letter'], mistakes: { kinds: 60, right: 15 }, counts: ['moves'],
  java: { answer: 'static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().characterReplacement(part[0], Integer.parseInt(part[1]))); }', line: ({ s, k }) => `${s} ${k}` }
});

test('in the window, one kind of letter is blue and at most k others are amber once it fits', () => {
  for (const { s, k } of inputs) for (const kind of ['window', 'letter', 'right']) {
    const run = trace(kind, { s, k }), about = `${kind} on ${s}, ${k}`;
    for (const { i, at, bad, lines, tags } of run.steps.slice(1, -1)) {
      const lanes = at.slice(0, s.length).map(({ lane }) => LANE[lane]), blue = s.split('').filter((_, j) => lanes[j] === 'less'), amber = lanes.filter(lane => lane === 'greater').length;
      assert.ok(new Set(blue).size <= 1, `step ${i}, ${about}`);
      if (lines.includes('best') && !bad) assert.ok(amber <= k, `step ${i}, ${about}`);
      const [left, right] = ['left', 'right'].map(name => tags.find(tag => tag.name === name)?.cell[1]);
      if (right !== undefined && left <= right && !bad) lanes.forEach((lane, j) => assert.equal(['less', 'greater'].includes(lane), j >= left && j <= right, `place ${j} in step ${i}, ${about}`));
    }
  }
});

test('the map counts the letters in the window', () => {
  for (const { s, k } of inputs) for (const kind of ['window', 'kinds']) {
    const run = trace(kind, { s, k });
    for (const step of run.steps) if (step.vars.loop) {
      const window = s.slice(+step.vars.start.match(/\d+/)[0], step.done), known = standing(run, step, 1), half = known.length / 2;
      assert.deepEqual(known.slice(0, half).map((c, i) => `${c}${known[half + i]}`).sort(), [...new Set(window)].map(c => `${c}${window.split(c).length - 1}`).sort(), `step ${step.i}, ${kind} on ${s}, ${k}`);
    }
  }
});

test('in the end the row has just one letter, with at most k replaced', () => {
  for (const { s, k } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { s, k }), want = longest({ s, k }), row = standing(run, run.steps.at(-1), 0).join('');
    assert.ok([...new Set(row)].some(c => row.includes(c.repeat(want))), `${kind} on ${s}, ${k}`);
    assert.ok([...row].filter((c, i) => c !== s[i]).length <= k);
  }
});
