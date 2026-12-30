/* What has to hold on every page that uses algorithms/shared/board.js, whatever its algorithm is. */
import assert from 'node:assert/strict';
import { fitsThePlayer } from './contract.js';

// the numbers on a sheet in a step, row by row, and those of a pile from the bottom to the top
export const standing = (run, { at }, sheet) => at.map((place, id) => ({ ...place, v: place.text ?? run.blocks[id].marks[0] }))
  .filter(place => !place.gone && place.sheet === sheet).sort((a, b) => a.row - b.row || a.col - b.col || (a.level || 0) - (b.level || 0)).map(place => place.v);

// for the pages whose down arrow goes from bar to bar of the timeline: only the first step of each has depth 1
export function barByBar(run, about) {
  const first = new Map(run.calls.filter(call => call.depth === 1).flatMap(({ start, end }) => Array.from({ length: end - start }, (_, i) => [start + i, !i])));
  run.steps.forEach(({ depth }, i) => assert.equal(depth, first.get(i) === false ? 2 : 1, `the depth of step ${i}, ${about}`));
  return first;
}

// for versions with recursion, whose bars are calls inside of calls: every step has the depth of the call that it is in, so the down arrow goes past all
// the calls that this one makes
export function callByCall(run, about) {
  run.steps.forEach(({ depth }, i) => assert.equal(depth, Math.max(1, ...run.calls.filter(({ start, end }) => start <= i && i < end).map(call => call.depth)), `the depth of step ${i}, ${about}`));
}

/* For the pages of recursion.js that go down a tree: in every step, the open calls on this sheet are the way from the root to a node, with that node on the
   right. In front of each stands what it knows by now, which is nothing or what knows(node) says. nodes are those of the tree, and their blocks are the
   first ones. In the end, no call is open. */
export function callsShown(run, nodes, knows, about, { sheet = 1, given = 1 } = {}) {
  let most = 0;
  for (const step of run.steps) {
    const row = k => step.at.map((place, id) => ({ ...place, v: place.text ?? run.blocks[id].marks[0] })).filter(place => !place.gone && place.sheet === sheet && place.row === k).sort((a, b) => a.col - b.col).map(({ v }) => v);
    const open = row(0), known = Array.from({ length: knows(nodes[0]).length }, (_, k) => row(given + k)), fits = node => { const way = []; for (let up = node; up; up = up.up) way.unshift(up); return way.length === open.length && way.every(({ val }, i) => val === open[i]) && known.every((values, k) => values.length === open.length && values.every((v, i) => v === '' || v === knows(way[i])[k])); };
    assert.ok(!open.length || nodes.some(fits), `the open calls ${open} in step ${step.i} are no way down, or know something else, ${about}`);
    most = Math.max(most, open.length);
  }
  assert.equal(most, Math.max(...nodes.map(({ deep }) => deep + 1)), `the most open calls, ${about}`);
  assert.ok(run.steps.at(-1).at.every(place => place.gone || place.sheet !== sheet), `a call is open in the end, ${about}`);
}

/* For the pages with makeDescent() of shared/tree.js: what is still possible is blue and stands in the tray, side by side with nothing else between, and there
   are as many of them as left says, if a step has that. nodes are those of the tree, and their blocks are the first ones. best(step) can say which number
   is the best answer so far, which is blue as well, wherever it stands. */
export function partShown(run, nodes, { LANE }, about, best = () => null) {
  for (const step of run.steps) {
    const { at, trays, left, i, tags } = step, kept = nodes.findIndex(({ val }) => String(val) === String(best(step)));
    if (!tags.some(({ name }) => name === 'root')) continue;
    const [[, from, to, row, last] = []] = trays[0] || [], inside = nodes.map((_, id) => at[id].col >= from && at[id].col < to && at[id].row >= row && at[id].row <= last), blue = nodes.map((_, id) => LANE[at[id].lane] === 'less');
    assert.deepEqual(inside.map((is, id) => (is || id === kept) && !['greater', 'equal'].includes(LANE[at[id].lane])), blue, `the tray in step ${i}, ${about}`);
    if (left !== undefined && blue.includes(true)) assert.equal(left, inside.filter(Boolean).length, `how many are left in step ${i}, ${about}`);
  }
}

/* For the pages with makeWalk() of shared/tree.js: the numbers come into the row on sheet 2 in order, each below its node, and on the stack of sheet 1 is what is
   still to come, with the next one on top. nodes are those of the tree, and their blocks are the first ones. */
export function orderShown(run, nodes, about) {
  const order = node => node ? [...order(node.left), node, ...order(node.right)] : [], sorted = order(nodes[0]);
  for (const { at, i } of run.steps) {
    const on = sheet => at.map((place, id) => ({ ...place, v: place.text ?? run.blocks[id].marks[0] })).filter(place => !place.gone && place.sheet === sheet).sort((a, b) => a.col - b.col), row = on(2), stack = on(1).map(({ v }) => v);
    assert.deepEqual(row.map(({ v, col }) => [v, col]), sorted.slice(0, row.length).map(node => [node.val, at[nodes.indexOf(node)].col]), `the row in step ${i}, ${about}`);
    const rest = sorted.slice(row.length).map(({ val }) => val);
    assert.deepEqual(stack.toReversed(), rest.filter(v => stack.includes(v)), `the stack in step ${i}, ${about}`);
  }
}

/* For the pages of calls.js, where every bar is a call. At the end the last sheet has every answer, blue if it is the one in want and
   pink if not. write is how a number that is not whole looks on its block. */
export function answersStand(run, want, { LANE }, about, write = value => value.toFixed(2)) {
  const inside = barByBar(run, about);
  run.steps.forEach(({ call }, i) => assert.equal(!!call, inside.has(i), `the call of step ${i}, ${about}`));
  const last = run.steps.at(-1), sheet = run.board.sheets.length - 1, calls = run.answer.flatMap((value, i) => value === undefined ? [] : i);
  assert.deepEqual(standing(run, last, sheet), calls.map(i => run.answer[i]).map(value => typeof value !== 'number' ? String(value) : Number.isInteger(value) ? value : write(value)), about);
  const lanes = last.at.filter(place => !place.gone && place.sheet === sheet).sort((a, b) => a.row - b.row || a.col - b.col).map(({ lane }) => LANE[lane]);
  assert.deepEqual(lanes, calls.map(i => run.answer[i] === want[i] ? 'less' : 'equal'), about);
}

// for the pages with one number as the answer: in the end it stands on the first sheet, blue if it is right and pink if it is not
export function answerStands(run, { LANE }, about) {
  const lanes = run.steps.at(-1).at.flatMap((place, id) => !place.gone && place.sheet === 0 && (place.text ?? run.blocks[id].marks[0]) === run.answer ? LANE[place.lane] : []);
  assert.ok(lanes.includes(run.right ? 'less' : 'equal'), `the answer is ${lanes.join() || 'not there'}, ${about}`);
}

export function fitsTheBoard(run, code, { layout, LANE }, about) {
  const DONE = LANE.indexOf('done');                   // the trays have a colour only for the lanes before it
  fitsThePlayer(run, code, LANE);
  const sheets = layout.sheets(run), blocks = layout.blocks(run);
  assert.ok(blocks.every(({ marks }) => marks.length === 1));
  for (const sheet of sheets) for (const size of ['x', 'y', 'z', 'w', 'd', 'high']) assert.ok(Number.isFinite(sheet[size]), `${size} of a sheet, ${about}`);
  run.steps.forEach((step, i) => {
    const where = `step ${i}, ${about}`, places = blocks.map(({ w, h }, id) => ({ w, h, ...layout.place(run, step, id) })), seen = places.filter(place => !place.gone);
    assert.equal(step.i, i);
    assert.equal(step.at.length, blocks.length, `a block has no place at ${where}`);
    places.forEach(({ x, z, w, h, lane, marks }, id) => {
      const sheet = sheets[step.at[id].sheet], half = w / 2;
      assert.ok(x - half > sheet.x && x + half < sheet.x + sheet.w && z - .37 > sheet.z && z + .37 < sheet.z + sheet.d, `a block sticks out of its sheet at ${where}`);
      assert.ok(half >= (blocks[id].corner ?? .2) && (h >= .4 || h >= .18 && h <= .28) && h < sheet.high, `a block has an odd size at ${where}`);       // between these two, its number is neither on the front nor on top
      assert.ok(LANE[lane] && marks[0] !== undefined, where);
    });
    const here = step.at.filter(place => !place.gone);
    for (const { sheet, col, row, level } of here) {
      assert.ok(sheets[sheet].start <= i, `a block stands on a sheet that is not there yet at ${where}`);
      if (level) assert.ok(here.some(b => b.sheet === sheet && b.col === col && b.row === row && (b.level || 0) === level - 1), `a block in a pile stands on nothing at ${where}`);
    }
    seen.forEach((a, k) => { for (const b of seen.slice(k + 1)) assert.ok(a.y !== b.y || Math.abs(a.x - b.x) > (a.w + b.w) / 2 + .009 || Math.abs(a.z - b.z) > .75, `two blocks in one place at ${where}`); });
    const tags = layout.tags(run, step), names = tags.map(tag => tag.name);
    assert.equal(new Set(names).size, names.length, `two tags have the same name at ${where}: ${names}`);
    for (const tag of tags) assert.ok(tag.id === 'fence' ? step.line !== null : tag.at ? tag.at.every(Number.isFinite) : places[tag.id] && !places[tag.id].gone, `the tag ${tag.name} belongs to nothing at ${where}`);
    for (const [id, trays] of Object.entries(layout.trays(run, step))) {
      assert.ok(trays.length <= sheets[id].trays, `too many trays at ${where}`);
      for (const [lane, x0, x1, z0, z1] of trays) assert.ok([x0, x1, z0, z1].every(Number.isFinite) && (x0 < x1 || Math.abs(x0 - x1 - .4) < 1e-9) && z0 < z1 && lane < DONE, `a tray at ${where}`);
    }
    if (run.steps[0].next) {                                                             // a linked list: every link goes from a node that is there to another
      assert.ok(blocks.length <= 32, 'the scene has 32 arcs');
      assert.equal(step.next.length, blocks.length, where);
      step.next.forEach((to, id) => { if (to >= 0) assert.ok(places[to] && !places[to].gone && !places[id].gone, `a link from or to nothing at ${where}`); });
      for (const id of step.stale) assert.ok(step.next[id] >= 0, `a link that is not there is left over at ${where}`);
    }
    assert.ok(step.edges.length <= 96);
    for (const [a, b, lane = 0] of step.edges) assert.ok(a !== b && LANE[lane] && [a, b].every(id => places[id] && !places[id].gone), `an edge to nothing at ${where}`);
    assert.equal(new Set(step.edges.map(([a, b]) => `${a} ${b}`)).size, step.edges.length, `two edges between the same blocks at ${where}`);
    const { blocks: follow, sheets: whole } = layout.focus(run, i);
    assert.ok(follow ? follow.every(id => places[id]) : whole.length, where);
  });
}
