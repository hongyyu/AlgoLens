/* LRU Cache without its page: both solutions, both mistakes, and the Java shown beside them. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { visualizer } from '../load.js';
import { answersStand, fitsTheBoard } from './board.js';
import { costTests } from './costs.js';
import { CALLS, callList, runJava, skip } from './java.js';

const site = visualizer('lru-cache', 'trace, listing, KINDS, COSTS, layout, rng, LANE'), { trace, listing, KINDS, rng } = site;
const kinds = Object.keys(KINDS), random = rng(146), whole = (a, b) => a + Math.floor(random() * (b - a + 1));
const some = (n, keys) => Array.from({ length: n }, () => { const key = whole(1, keys); return random() < .5 ? ['put', key, whole(0, 99)] : ['get', key]; });
const inputs = [[2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]]], [3, [['put', 1, 10], ['put', 2, 20], ['put', 3, 30], ['get', 1], ['put', 4, 40], ['get', 2], ['put', 3, 33], ['put', 5, 50], ['get', 1], ['get', 4]]],
  [1, [['get', 5]]], [1, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 1], ['get', 2]]], [6, Array.from({ length: 14 }, (_, i) => ['put', i, i])], [2, [['put', 1, 1], ['put', 1, 2], ['get', 1]]],
  ...Array.from({ length: 300 }, (_, i) => [1 + i % 6, some(1 + i % 14, 2 + i % 7)])].map(([cap, list]) => ({ cap, list }));
const every = check => { for (const kind of kinds) for (const input of inputs) check(kind, input, trace(kind, input), `${kind} on ${input.cap}: ${callList(input.list)}`); };
// a list of [key, value], the newest first. It is slow, but there is not much that can go wrong
function slow(cap, list) {
  let all = [];
  const states = [], answers = list.map(([name, key, value]) => {
    const old = all.find(([k]) => k === key);
    if (name === 'put' || old) all = [[key, name === 'put' ? value : old[1]], ...all.filter(([k]) => k !== key)].slice(0, cap);
    states.push(all);
    return name === 'put' ? undefined : old ? old[1] : -1;
  });
  return { answers, states };
}

test('both solutions answer like a cache that forgets what was not used for the longest time', () => {
  for (const kind of ['list', 'linked']) for (const { cap, list } of inputs) {
    const { answer, right, steps } = trace(kind, { cap, list });
    assert.deepEqual([answer, right, steps.some(step => step.bad)], [slow(cap, list).answers, true, false], `${kind} on ${cap}: ${callList(list)}`);
  }
});

test('the entries stand in the order of use, and the lines lead from every key to its node', () => {
  for (const kind of ['list', 'linked']) for (const { cap, list } of inputs) {
    const run = trace(kind, { cap, list }), { states } = slow(cap, list), about = `${kind} on ${cap}: ${callList(list)}`;
    list.forEach((_, i) => {
      // LinkedHashMap lets one go after the call, so that is only seen in the next step
      const last = run.steps.findLastIndex(step => step.call && step.done === i), step = run.steps[kind === 'linked' ? last + 1 : last], want = kind === 'linked' && run.steps[last + 1].call ? null : states[i];
      const mark = id => step.at[id].text ?? run.blocks[id].marks[0], on = step.at.flatMap((place, id) => place.gone || place.sheet ? [] : { ...place, id }), rows = [...new Set(on.map(({ row }) => row))].sort((a, b) => a - b);
      const line = row => on.filter(place => place.row === rows[row]).sort((a, b) => a.col - b.col).map(({ id }) => id);
      if (kind === 'list') {
        const [keys, nodes, values] = [0, 1, 2].map(line);
        assert.deepEqual((nodes || []).map((id, k) => [mark(id), mark(values[k])]), states[i], `call ${i}, ${about}`);
        assert.deepEqual(keys.map(mark).sort(), nodes.map(mark).sort(), about);
        for (const [a, b] of step.edges) assert.ok(keys.includes(a) ? mark(a) === mark(b) && nodes.includes(b) : nodes.indexOf(b) === nodes.indexOf(a) + 1, `a line at call ${i}, ${about}`);
        assert.equal(step.edges.length, on.length ? keys.length + nodes.length - 1 : 0, about);
      } else if (want) assert.deepEqual(line(0).map((id, k) => [mark(id), mark(line(1)[k])]).reverse(), want, `call ${i}, ${about}`);
    });
  }
});

test('a mistake is called wrong exactly when an answer is', () => {
  const seen = { read: new Set, stay: new Set };
  for (const kind of ['read', 'stay']) for (const { cap, list } of inputs) {
    const { answer, right, steps } = trace(kind, { cap, list }), fine = JSON.stringify(answer) === JSON.stringify(slow(cap, list).answers), about = `${kind} on ${cap}: ${callList(list)}`;
    assert.deepEqual([right, !!steps.at(-1).bad], [fine, !fine], about);
    if (!fine) assert.ok(steps.slice(0, -1).some(step => step.bad), about);
    seen[kind].add(right);
  }
  assert.deepEqual([seen.read.size, seen.stay.size], [2, 2]);
  assert.deepEqual([trace('read', inputs[1]).answer[5], trace('stay', inputs[1]).answer[5]], [20, 20]);
});

test('what the calls returned stands on the last sheet, and a wrong answer is pink', () => every((kind, { cap, list }, run, about) => answersStand(run, slow(cap, list).answers, site, about)));

test('the player and the board can show every step', () => every((kind, input, run, about) => fitsTheBoard(run, listing(kind), site, about)));

test('counting without recording gives the same answer', () => every((kind, input, { answer, right }, about) => {
  const quiet = trace(kind, input, false);
  assert.deepEqual([quiet.answer, quiet.right, quiet.steps.length], [answer, right, 0], about);
}));

test('the Java on the page gives the answers the scene shows, mistakes included', { skip }, () => {
  const programs = Object.fromEntries(kinds.map(kind => [kind, listing(kind).map(line => line.text).join('\n')])), cases = kinds.flatMap(kind => inputs.map(input => [kind, input]));
  const got = runJava(programs, `${CALLS}
    public class Case {
        public static String run(String input) throws Exception { String[] part = input.split(" ", 2); return Calls.run(new LRUCache(Integer.parseInt(part[0])), part[1]); }
    }`, cases.map(([kind, { cap, list }]) => [kind, `${cap} ${callList(list)}`]));
  cases.forEach(([kind, input], i) => assert.deepEqual(got[i], trace(kind, input).answer.map(value => value ?? null), `${kind} on ${input.cap}: ${callList(input.list)}`));
});

costTests(site, {
  inputs: {
    'new keys': ({ n, k }) => `${k};${Array.from({ length: n }, (_, i) => `put ${i} ${i},get ${i}`)}`, 'the same keys': ({ n, k }, pick) => `${k};${Array.from({ length: n }, () => `put ${pick(1, k)} 7,get ${pick(1, k)}`)}`
  },
  sizes: [[256, 16], [1024, 256], [4096, 64]].map(([n, k]) => ({ n, k })), times: 2,
  java: { answer: `static void answer(String line) throws Exception { String[] part = line.split(";"); Series.run(new LRUCache(Integer.parseInt(part[0])), part[1]); }` }
});
