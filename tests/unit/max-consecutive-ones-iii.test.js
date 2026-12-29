/* Max Consecutive Ones III without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, windowShown } from './page.js';

const site = visualizer('max-consecutive-ones-iii', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng, LANE } = site;
const random = rng(1004), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = [[[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2], [[0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1], 3], [[0], 1], [[1], 1], [[0, 0, 0], 1], [[1, 1], 9], ...Array.from({ length: 240 }, (_, i) => [Array.from({ length: 1 + i % 16 }, () => +(whole(0, 9) < 3 + i % 5)), 1 + i % 5])].map(([list, k]) => ({ list, k }));
const zeros = list => list.filter(v => !v).length;
const longest = ({ list, k }) => { let best = 0; for (let i = 0; i < list.length; i++) for (let j = i + 1; j <= list.length; j++) if (zeros(list.slice(i, j)) <= k) best = Math.max(best, j - i); return best; };

pageTests(site, {
  inputs, want: longest, solutions: ['window', 'queue'], mistakes: { equal: 120, first: 50 }, counts: ['moves'],
  java: {
    answer: 'static String answer(String line) { String[] part = line.split(" "); return String.valueOf(new Solution().longestOnes(Arrays.stream(part[0].split(",")).mapToInt(Integer::parseInt).toArray(), Integer.parseInt(part[1]))); }',
    line: ({ list, k }) => `${list.join()} ${k}`
  }
});

test('stopping one zero too early is wrong as soon as there are k zeros', () => {
  for (const { list, k } of inputs) assert.equal(trace('equal', { list, k }).right, zeros(list) < k, `${list}, ${k}`);
});

test('the ones in the window are blue and its zeros amber, and the sheet in front counts them or has their places', () => {
  for (const { list, k } of inputs) for (const kind of ['window', 'queue', 'equal']) {
    const run = trace(kind, { list, k }), about = `${kind} on ${list}, ${k}`;
    windowShown(run, site, { n: list.length, newest: 'less', others: (step, i) => !list[i] }, about);
    for (const step of run.steps) if (step.vars.loop && step.vars.start) {
      const from = +step.vars.start.match(/\d+/)[0], inside = list.flatMap((v, i) => !v && i >= from && i < step.seen ? i : []);
      list.forEach((v, i) => { if (!v) assert.equal(LANE[step.at[i].lane], inside.includes(i) ? 'greater' : i < from ? 'done' : 'in', `place ${i} in step ${step.i}, ${about}`); });
      assert.deepEqual(standing(run, step, 1).map(Number), kind === 'queue' ? inside : [inside.length, k], `step ${step.i}, ${about}`);
    }
  }
});

test('in the end the longest row is there, with its zeros flipped', () => {
  for (const { list, k } of inputs) for (const kind of Object.keys(site.KINDS)) {
    const run = trace(kind, { list, k }), want = longest({ list, k }), row = standing(run, run.steps.at(-1), 0);
    assert.ok(row.join('').split('0').some(ones => ones.length === want), `${kind} on ${list}, ${k}`);
    assert.ok(row.filter((v, i) => v && !list[i]).length <= k);
  }
});
