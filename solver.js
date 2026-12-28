/* The cube on the main page as numbers: what a turn does to its stickers, and a way back from any mix-up. There is no drawing in this file.
   A turn is a number from 0 to 17: axis * 6 + (3 on the positive side) + quarters - 1. Axis 0 has the left and right layers, 1 the bottom
   and top, 2 the back and front, and quarters run counterclockwise as seen from the positive end. */
const axisOf = turn => Math.floor(turn / 6), layerOf = turn => Math.floor(turn / 3), quarters = turn => turn % 3 + 1, undo = turn => turn + 2 - turn % 3 * 2;

/* ---- the 48 stickers that move ---- */
// a place for a sticker is the piece it is on, from [-1, -1, -1] to [1, 1, 1], and the axis it faces along
const PLACES = [];
for (let i = 0; i < 27; i++) {
  const at = [i % 3 - 1, Math.floor(i / 3) % 3 - 1, Math.floor(i / 9) - 1], axes = [0, 1, 2].filter(a => at[a]);
  if (axes.length > 1) for (const axis of axes) PLACES.push({ at, axis, corner: axes.length === 3 });
}
// a state says which sticker is in each place, then whether the number of quarter turns so far is odd
const SOLVED = [...PLACES.keys(), 0];
const FROM = [...Array(18).keys()].map(turn => {      // the place that each place gets its sticker from
  const a = axisOf(turn), b = (a + 1) % 3, c = (a + 2) % 3, side = layerOf(turn) % 2 ? 1 : -1, from = [...PLACES.keys()];
  PLACES.forEach((place, i) => {
    if (place.at[a] !== side) return;
    let { at, axis } = place;
    for (let q = quarters(turn); q; q--) {
      const next = [...at];
      next[b] = -at[c]; next[c] = at[b];
      at = next;
      if (axis !== a) axis = b + c - axis;
    }
    from[PLACES.findIndex(p => p.axis === axis && p.at.join() === at.join())] = i;
  });
  return from;
});
function turned(state, turn) {
  const from = FROM[turn], next = new Array(49);
  for (let i = 0; i < 48; i++) next[i] = state[from[i]];
  next[48] = state[48] ^ quarters(turn) & 1;
  return next;
}

/* ---- the way back, in four stages (Thistlethwaite's idea) ----
   Each stage looks at one property of the pieces and gets it right for all of them. After it only turns that keep it right are allowed,
   so the next stage has fewer to choose from. What a stage looks at is a mark on every sticker, read in one place on each piece. */
const READ = [...PLACES.keys()].filter(i => PLACES[i].axis === (PLACES[i].at[1] ? 1 : 2));
const STAGES = [
  { quarter: [0, 1, 2], mark: ({ at, axis, corner }) => corner ? 0 : +(axis !== (at[1] ? 1 : 2)) },                                                            // edges the right way round
  { quarter: [0, 1], mark: ({ at: [x, y, z], axis, corner }) => !corner ? +!y : axis === 1 ? 0 : x * y * z > 0 === (axis === 0) ? 1 : 2 },                     // corners too, and the middle layer's edges in it
  { quarter: [1], odd: true, mark: ({ at, corner }) => corner ? 2 * (at[1] < 0) + (at[0] * at[2] < 0) : at.indexOf(0) },                                       // every edge in its own slice, corners in their pairs
  { quarter: [], mark: ({ at }) => { const [p, q] = at.filter(Boolean); return 2 * (p > 0) + (q > 0); } }                                                      // everything home, with half turns only
].map(({ quarter, odd, mark }) => ({ odd, marks: PLACES.map(mark), turns: [...Array(18).keys()].filter(t => quarters(t) === 2 || quarter.includes(axisOf(t))) }));

/* Every stage is a breadth-first search from both ends, the mixed cube and the solved one, until the two meet.
   It takes a moment, so it is a generator: each next() does a little of the work, and the last one returns the turns. */
function* solve(state) {
  const path = [];
  for (const { odd, marks, turns } of STAGES) {
    const look = s => { let key = odd ? s[48] : 0; for (const i of READ) key = key * 4 + marks[s[i]]; return key; };
    const here = { state }, home = { state: SOLVED, back: true }, line = [here, home], seen = new Map([[look(state), here], [look(SOLVED), home]]);
    if (seen.size === 1) continue;                    // right already
    let meet = null;
    for (let i = 0; !meet; i++) {
      const from = line[i];
      for (const turn of turns) {
        const next = { state: turned(from.state, turn), turn, from, back: from.back }, key = look(next.state), other = seen.get(key);
        if (!other) { seen.set(key, next); line.push(next); }
        else if (other.back !== from.back) { meet = from.back ? [other, undo(turn), from] : [from, turn, other]; break; }
      }
      if (i % 64 === 63) yield;
    }
    const way = [meet[1]];
    for (let s = meet[0]; s.from; s = s.from) way.unshift(s.turn);
    for (let s = meet[2]; s.from; s = s.from) way.push(undo(s.turn));
    for (const turn of way) { state = turned(state, turn); add(path, turn); }
  }
  return path;
}

// two turns of one layer in a row are one turn, or none
function add(path, turn) {
  let i = path.length - 1;
  if (i > 0 && layerOf(path[i]) !== layerOf(turn) && axisOf(path[i]) === axisOf(turn)) i--;      // the layer across does not get in the way
  if (i < 0 || layerOf(path[i]) !== layerOf(turn)) return path.push(turn);
  const q = (quarters(path[i]) + quarters(turn)) % 4;
  path.splice(i, 1, ...q ? [layerOf(turn) * 3 + q - 1] : []);
}

function mix(length) {
  const turns = [];
  while (turns.length < length) {
    const turn = Math.floor(Math.random() * 18);
    if (!turns.length || axisOf(turn) !== axisOf(turns[turns.length - 1])) turns.push(turn);
  }
  return turns;
}
