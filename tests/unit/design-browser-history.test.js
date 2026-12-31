/* Design Browser History without its page: both solutions, the mistake, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard, standing } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('design-browser-history', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(1472), whole = (a, b) => a + Math.floor(random() * (b - a + 1)), NAMES = ['news', 'mail', 'maps', 'shop', 'chat', 'wiki'];
const some = n => Array.from({ length: n }, () => random() < .45 ? ['visit', NAMES[whole(0, 5)]] : [random() < .6 ? 'back' : 'forward', whole(1, 4)]);
const inputs = [[['visit', 'google'], ['visit', 'facebook'], ['visit', 'youtube'], ['back', 1], ['back', 1], ['forward', 1], ['visit', 'linkedin'], ['forward', 2], ['back', 2], ['back', 7]], [['back', 1]], [['forward', 3]], [['visit', 'news'], ['back', 1], ['visit', 'news'], ['forward', 1]],
  Array.from({ length: 14 }, (_, i) => ['visit', NAMES[i % 6]]), Array.from({ length: 14 }, (_, i) => i < 7 ? ['visit', NAMES[i % 6]] : i < 9 ? ['back', 3] : ['forward', 1]), ...Array.from({ length: 200 }, (_, i) => some(1 + i % 14))].map(list => ({ home: 'home', list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${callList(input.list)}`); };
// goes page by page, with the pages before and after the open one
function model({ home, list }) {
  let before = [], page = home, after = [];
  const states = [], answer = list.map(([name, x]) => {
    if (name === 'visit') { before = [...before, page]; page = x; after = []; } else for (let i = 0; i < x; i++) {
      if (name === 'back' && before.length) { after = [page, ...after]; page = before.at(-1); before = before.slice(0, -1); } else if (name === 'forward' && after.length) { before = [...before, page]; [page, ...after] = after; }
    }
    states.push([before, page, after]);
    return name === 'visit' ? undefined : page;
  });
  return { answer, states };
}

test('both solutions end on the right page', () => {
  for (const kind of ['two', 'list']) for (const input of inputs) {
    const { answer, right, steps } = trace(kind, input);
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [model(input).answer, true, false], `${kind} on ${callList(input.list)}`);
  }
});

test('the mistake is called wrong exactly when an answer is', () => {
  for (const input of inputs) {
    const { answer, right, steps } = trace('keep', input), want = model(input).answer;
    assert.equal(right, answer.every((value, i) => value === want[i]), callList(input.list));
    assert.equal(!!steps.at(-1).bad, !right);
    if (!right) assert.match(steps.find(step => step.bad).say, /forward still has/);
  }
});

test('after every call the open page stands between those before it and those after it', () => {
  for (const input of inputs) {
    const two = trace('two', input), row = trace('list', input);
    model(input).states.forEach(([before, page, after], i) => {
      const last = run => run.steps.findLast(step => step.call && step.done === i), about = `call ${i} of ${callList(input.list)}`;
      assert.deepEqual(standing(two, last(two), 0), [...before, page, ...[...after].reverse()], about);
      assert.deepEqual(standing(row, last(row), 0).slice(0, before.length + 1 + after.length), [...before, page, ...after], about);
      assert.equal(last(two).open, page);
    });
  }
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, input, run, about) => answersStand(run, model(input).answer, site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistake included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { return Calls.run(new BrowserHistory("home"), input); }
    }`, cases.map(([kind, { list }]) => [kind, callList(list)]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${callList(input.list)}`));
});

const visits = n => Array.from({ length: n }, (_, i) => `visit page${i}`), far = ({ n }) => [...visits(n), `back ${n}`, 'visit new', 'back 1', 'forward 1'].join();         // every page has to be thrown out at once
costTests(site, {
  inputs: { usual: ({ n, k }) => [...visits(n), `back ${k}`, `forward ${k}`, 'visit new'].join(), short: ({ n }) => visits(n).flatMap(visit => [visit, 'back 1', 'forward 1']).join() }, slow: { two: far },
  sizes: [[64, 16], [256, 8], [1024, 64]].map(([n, k]) => ({ n, k })),
  java: { answer: 'static void answer(String line) throws Exception { Series.run(new BrowserHistory("home"), line); }' }
});
