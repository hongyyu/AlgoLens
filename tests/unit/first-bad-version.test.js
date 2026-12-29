/* First Bad Version without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('first-bad-version', 'trace, listing, KINDS, layout, LANE'), { trace } = site;
const inputs = Array.from({ length: 14 }, (_, i) => i + 1).flatMap(n => Array.from({ length: n }, (_, i) => ({ n, bad: i + 1 })));

pageTests(site, {
  inputs, want: ({ bad }) => bad, solutions: ['half', 'each'], mistakes: { skip: 25, same: inputs.length }, counts: ['rounds'],
  java: {
    answer: `static String answer(String line) {
      String[] part = line.split(" ");
      VersionControl.bad = Integer.parseInt(part[1]);
      VersionControl.asked = 0;
      return Arrays.asList(new Solution().firstBadVersion(Integer.parseInt(part[0])), VersionControl.asked).toString();
    }`,
    more: `class VersionControl {
      static int bad, asked;
      boolean isBadVersion(int version) { asked++; return version >= bad; }
    }`,
    line: ({ n, bad }) => `${n} ${bad}`, also: ['rounds']
  }
});

test('half of the versions are ruled out by every question, and one by one takes as many as there are good ones', () => {
  for (const input of inputs) {
    const { n, bad } = input;
    assert.ok(trace('half', input).rounds <= Math.ceil(Math.log2(n)), JSON.stringify(input));
    assert.equal(trace('each', input).rounds, Math.min(bad, n - 1), JSON.stringify(input));
  }
});

test('a version is tall as soon as it is clear that it is bad, and low when it is good', () => {
  for (const kind of ['half', 'each', 'skip', 'same']) for (const input of inputs) {
    const run = trace(kind, input), about = `${kind} on ${JSON.stringify(input)}`;
    if (kind !== 'each') rangeShown(run, site, { n: input.n, from: 1 }, about);
    for (const { i, at } of run.steps) at.slice(0, input.n).forEach(({ h }, k) => assert.ok(h === .65 || (h > .65) === (k + 1 >= input.bad), `version ${k + 1} in step ${i}, ${about}`));
    const { rounds, steps } = run, asked = standing(run, steps.at(-1), 1);
    assert.equal(asked.length, rounds, about);
  }
});
