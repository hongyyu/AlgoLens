/* For visualizers of a class, with board.js: a series of calls, [[name, argument]], and what they return, which stands in the cells
   of a sheet in front. */

// a row of blocks that is served from the front, such as a queue: ids[0] is next
function makeLine(tape, sheet, row = 0) {
  const ids = [], seat = () => ids.forEach((id, col) => Object.assign(tape.at[id], { sheet, row, col, level: 0 }));
  return { ids, seat, offer(id) { ids.push(id); seat(); }, poll() { const id = ids.shift(); seat(); return id; } };
}

/* list has the calls, wants what each should return, with undefined for one that returns nothing, and sheet is where the answers go.
   With more answers than wrap, they stand in several rows. write is how an answer looks on its block.
     begin(lane, text, counts)   a call starts, with a bar in the timeline. text is how the heading shows it. counts is false for the constructor
     give(value, from, move)     its answer: a copy of the block from, or that block itself, or a new one
     end()                       it is over
     now                         what a step has to know about it. Only its first step has depth 1, so the down arrow goes from call to call */
function makeSeries(tape, sheet, list, wants, wrap = Infinity, write = short) {
  const got = wants.map(() => undefined), names = list.flatMap(([name], i) => wants[i] === undefined ? [] : name);
  const DEEP = 1.8, seat = k => ({ col: k % wrap, row: wrap === Infinity ? 0 : Math.floor(k / wrap) * DEEP });          // a row is so deep that the names fit in front of it
  let bar = null, call = null, counted = true, done = 0, at = -1;
  return {
    got, count: names.length,
    // the sheet for the board. Where different calls return something, the name of each stands in front of its answer
    sheet(cols) {
      const words = new Set(names).size > 1 ? names : [], rows = Math.ceil(names.length / wrap);
      return rows < 2 ? { name: 'returns', cols, print: words.map((name, col) => [col, name]) } : { name: 'returns', cols: wrap, rows: rows * DEEP - .45, print: words.map((name, k) => [k % wrap, name, seat(k).row + .7]) };
    },
    get now() { return { call, done, depth: bar && tape.now > bar.start ? 2 : 1 }; },
    begin(lane, text, counts = true) {
      bar = tape.open(lane, 1); call = text; counted = counts;
      if (counts && wants[done] !== undefined) at++;
    },
    end() { tape.close(bar); bar = call = null; if (counted) done++; },
    want: () => wants[done],
    give(value, from, move = false) {
      const right = value === wants[done], place = { sheet, ...seat(at), level: 0, gone: false, lane: right ? LESS : EQUAL, text: undefined };
      const id = from === undefined ? tape.add(write(value), place) : move ? from : tape.copy(from, write(value));
      Object.assign(tape.at[id], place);
      got[done] = value;
      return { id, right };
    },
    wrong: () => got.filter((value, i) => value !== wants[i]).length
  };
}
// how an answer is written on its block: two places after the point if it is not whole
const short = value => typeof value !== 'number' ? String(value) : Number.isInteger(value) ? value : value.toFixed(2);
