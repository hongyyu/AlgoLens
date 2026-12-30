/* Zigzag Iterator without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { runJava, skip } from './java.js';

const site = visualizer('zigzag-iterator', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(281), some = n => Array.from({ length: n }, () => Math.floor(random() * 120) - 20);
const inputs = [{ list: [1, 2], other: [3, 4, 5, 6] }, { list: [1], other: [] }, { list: [], other: [1] }, { list: [], other: [1, 2] }, { list: [7, 7], other: [7, 7] }];
for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) if (a + b) inputs.push({ list: some(a), other: some(b) });
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${JSON.stringify(input)}`); };
function zigzag({ list, other }) {
  const a = [...list], b = [...other], out = [];
  while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); }
  return out;
}

test('both solutions take a number from each list in turn, and then the rest', () => {
  for (const kind of ['queue', 'turns']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [zigzag(input), true, false], `${kind} on ${JSON.stringify(input)}`);
  }
});

test('with && in hasNext, all that comes after the shorter list is left out', () => {
  for (const input of inputs) {
    const { list: { length: a }, other: { length: b } } = input, out = a > b ? 2 * b : Math.max(0, 2 * a - 1), { answer, right, steps } = trace('short', input), last = steps.at(-1);
    assert.deepEqual(answer, zigzag(input).slice(0, out), JSON.stringify(input));
    assert.equal(right, out === a + b);
    assert.equal(last.bad, !right);
    assert.equal(last.at.filter(({ lane, gone }) => !gone && site.LANE[lane] === 'equal').length, a + b - out, 'what is left out is pink');
  }
});

test('the numbers stand on the last sheet in the order they came out', () => every((kind, input, run, about) => {
  for (const step of run.steps) assert.deepEqual(standing(run, step, run.board.sheets.length - 1), run.answer.slice(0, step.done), about);
}));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.steps.length], [answer, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `
    import java.util.*;
    public class Case {
        static List<Integer> list(String text) { return text.isEmpty() ? new ArrayList<>() : Arrays.stream(text.split(",")).map(Integer::valueOf).toList(); }
        public static String run(String input) {
            String[] part = input.split(";", -1);
            ZigzagIterator it = new ZigzagIterator(list(part[0]), list(part[1]));
            List<Integer> got = new ArrayList<>();
            while (it.hasNext()) got.add(it.next());
            return got.toString();
        }
    }`, cases.map(([kind, { list, other }]) => [kind, `${list};${other}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer, `${kind} on ${JSON.stringify(input)}`));
});

const both = share => ({ n }, pick) => { const [a, b] = [n, n * share].map(length => Array.from({ length }, () => pick(-9, 99))); return `${a};${b};${[...a, ...b].flatMap(() => ['hasNext', 'next'])}`; };
costTests(site, {
  inputs: { uneven: both(.5), even: both(1), single: both(0) },
  java: {
    answer: `static List<Integer> list(String text) { return text.isEmpty() ? List.of() : java.util.Arrays.stream(text.split(",")).map(Integer::valueOf).toList(); }
      static void answer(String line) throws Exception { String[] part = line.split(";"); Series.run(new ZigzagIterator(list(part[0]), list(part[1])), part[2]); }`
  }
});
