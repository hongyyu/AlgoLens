/* What has to hold on every page that uses algorithms/shared/board.js, whatever its algorithm is. */
import assert from 'node:assert/strict';
import { fitsThePlayer } from './contract.js';

export function fitsTheBoard(run, code, { layout, LANE }, about) {
  const DONE = LANE.indexOf('done');                   // the trays have a colour only for the lanes before it
  fitsThePlayer(run, code, LANE);
  const sheets = layout.sheets(run), blocks = layout.blocks(run);
  assert.ok(blocks.every(({ marks }) => marks.length === 1));
  for (const sheet of sheets) for (const size of ['x', 'y', 'z', 'w', 'd', 'high']) assert.ok(Number.isFinite(sheet[size]), `${size} of a sheet, ${about}`);
  run.steps.forEach((step, i) => {
    const where = `step ${i}, ${about}`, places = blocks.map((_, id) => layout.place(run, step, id)), seen = places.filter(place => !place.gone);
    assert.equal(step.i, i);
    assert.equal(step.at.length, blocks.length, `a block has no place at ${where}`);
    for (const { x, y, z, lane, marks } of places) {
      const sheet = sheets.find(sheet => sheet.y === y);
      assert.ok(x - .37 > sheet.x && x + .37 < sheet.x + sheet.w && z - .37 > sheet.z && z + .37 < sheet.z + sheet.d, `a block sticks out of its sheet at ${where}`);
      assert.ok(LANE[lane] && marks[0] !== undefined, where);
    }
    for (const place of seen) assert.ok(sheets.find(sheet => sheet.y === place.y).start <= i, `a block stands on a sheet that is not there yet at ${where}`);
    seen.forEach((a, k) => { for (const b of seen.slice(k + 1)) assert.ok(a.y !== b.y || Math.abs(a.x - b.x) > .75 || Math.abs(a.z - b.z) > .75, `two blocks in one place at ${where}`); });
    const tags = layout.tags(run, step), names = tags.map(tag => tag.name);
    assert.equal(new Set(names).size, names.length, `two tags have the same name at ${where}: ${names}`);
    for (const tag of tags) assert.ok(tag.at ? tag.at.every(Number.isFinite) : places[tag.id] && !places[tag.id].gone, `the tag ${tag.name} belongs to nothing at ${where}`);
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
    assert.ok(step.edges.length <= 64);
    for (const id of step.edges.flat()) assert.ok(places[id] && !places[id].gone, `an edge to nothing at ${where}`);
    const { blocks: follow, sheets: whole } = layout.focus(run, i);
    assert.ok(follow ? follow.every(id => places[id]) : whole.length, where);
  });
}
