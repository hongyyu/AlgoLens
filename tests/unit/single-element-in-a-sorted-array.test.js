/* Single Element in a Sorted Array without its page. What every such page has to do is in page.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { standing } from './board.js';
import { pageTests, rangeShown } from './page.js';

const site = visualizer('single-element-in-a-sorted-array', 'trace, listing, KINDS, layout, rng, LANE'), { trace, rng } = site;
const random = rng(540), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const inputs = Array.from({ length: 7 }, (_, n) => Array.from({ length: n + 1 }, (_, before) => [0, 1, 2].map(() => { let v = whole(-1, 3); return { list: Array.from({ length: n + 1 }, (_, i) => { v += whole(1, 4); return i === before ? [v] : [v, v]; }).flat() }; }))).flat(2);
const single = ({ list }) => list.find(v => list.indexOf(v) === list.lastIndexOf(v));

pageTests(site, {
  inputs, want: single, solutions: ['pairs', 'xor'], mistakes: { odd: 40, one: 50 }, counts: ['rounds'],
  java: { answer: `static String answer(String line) { return String.valueOf(new Solution().singleNonDuplicate(Arrays.stream(line.split(",")).mapToInt(Integer::parseInt).toArray())); }`, line: ({ list }) => list.join() }
});

test('the single number is always in what is still possible, which starts and ends at an even place', () => {
  for (const input of inputs) {
    const { steps, rounds } = trace('pairs', input), about = JSON.stringify(input), at = input.list.indexOf(single(input));
    for (const { vars } of steps) if (vars.range) { const [low, high] = vars.range.match(/\d+/g).map(Number); assert.ok(low <= at && at <= high && low % 2 === 0 && high % 2 === 0, about); }
    assert.ok(rounds <= 3, about);
    rangeShown({ steps: steps.filter(step => step.depth === 2) }, site, { n: input.list.length }, about);
  }
});

test('an odd place in the middle leads the wrong way, but now and then back to the single number', () => {
  let back = 0;
  for (const input of inputs) {
    const { steps, right, broken, answer } = trace('odd', input), odd = steps.some(({ vars }) => vars.mid && vars.mid.match(/\d+/)[0] % 2), about = JSON.stringify(input);
    if (!odd) assert.ok(right, about); else if (right) back++;
    assert.equal(broken, answer === null, about);
  }
  assert.ok(back > 0 && back < 25, `${back}`);
});

test('moving by one never ends unless the single number comes first', () => {
  for (const input of inputs) assert.equal(trace('one', input).stuck, input.list.indexOf(single(input)) > 0, JSON.stringify(input));
});

test('XOR shows what it has after every number', () => {
  for (const input of inputs) {
    const run = trace('xor', input);
    let value = 0;
    for (const step of run.steps) {
      if (step.lines[0] === 'xor') value ^= +step.vars.each.match(/\d+/)[0];
      if (step.i) assert.deepEqual(standing(run, step, 1), [value], JSON.stringify(input));
    }
  }
});
