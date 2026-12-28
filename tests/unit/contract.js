/* What algorithms/shared/player.js needs from the run of any engine. A new visualizer can be checked with this too. */
import assert from 'node:assert/strict';

export function fitsThePlayer({ steps, calls }, listing, LANE) {
  const keys = listing.map(line => line.key).filter(Boolean), end = steps.length;
  assert.equal(new Set(keys).size, keys.length, 'two lines of the code have the same mark');

  steps.forEach((step, i) => {
    assert.ok(step.lines.length, `step ${i} has no line to highlight`);
    for (const key of [...step.lines, ...Object.keys(step.vars)]) assert.ok(keys.includes(key), `step ${i} points at "${key}", which is not in the code`);
    assert.ok(step.say, `step ${i} says nothing`);
    assert.doesNotMatch(step.say + Object.values(step.vars), /undefined|NaN|\[object/, `step ${i}`);
    assert.ok(step.depth >= 1, `step ${i} has no depth, which the down arrow goes by`);
    for (const tag of step.tags) assert.ok(tag.name && ['up', 'down'].includes(tag.side) && LANE[tag.lane], `step ${i} has a name tag that cannot be drawn: ${JSON.stringify(tag)}`);
  });

  // the timeline: the first bar is the whole run, and every other one has a length and lies inside it
  assert.deepEqual([calls[0].start, calls[0].end, calls[0].depth], [0, end, 0]);
  for (const call of calls) assert.ok(call.start < call.end && call.end <= end && LANE[call.lane], `a bar from ${call.start} to ${call.end} on a timeline of ${end}`);
}
