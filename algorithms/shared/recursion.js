/* For visualizers of recursion, with board.js: the calls that are still open stand side by side on a sheet of their own, the first one on the left and
   the one that runs on the right. Each is a column. The blocks at the back are what it was called with, and flat ones in front of them what it knows by
   now, which is nothing at first. When a call returns, its column goes into the place where its answer is kept.
   rows are the names of these rows, and given is how many of them are what a call was called with. */
function makeOpen(tape, sheet, rows, { given = 1, first = rows.length > 1 ? 1.3 : 0, pitch = given > 1 ? 1.15 : 1 } = {}) {
  const { at } = tape, calls = [], top = () => calls.at(-1);
  const open = {
    calls, most: 0, get size() { return calls.length; }, get ids() { return calls.flatMap(({ ids }) => ids); }, get top() { return top(); },
    // a new call. from has the block for each of the rows that it was called with, or [block, text] if that is not what the block says. item is whatever
    // the engine wants to know about it
    push(from, item, lane = GREATER) {
      const sources = from.map(one => [one].flat()), ids = rows.map((_, row) => {
        const [block, text] = sources[row] || [sources[0][0], ''], id = tape.copy(block, text);
        Object.assign(at[id], { sheet, col: first + calls.length, row, level: 0, gone: false, lane: row < given ? lane : IN, h: row < given ? .5 : .2, ...text === undefined ? {} : { text } });
        return id;
      });
      calls.push({ ids, item, from: sources.map(([block]) => block) });
      open.most = Math.max(open.most, calls.length);
      return ids;
    },
    // what the call that runs knows now, in one of its rows
    tell(row, text, lane = LESS) { const id = top().ids[row]; Object.assign(at[id], { text, lane }); return id; },
    // the call that runs returns. Its answer goes to a row of the one that made it, and without a row, or if there is none, the column is just gone
    back(row, text, lane = LESS) {
      const { ids, item, from } = calls.pop(), into = row === undefined || !calls.length ? null : open.tell(row, text, lane);
      ids.forEach((id, k) => { const { sheet, col, row, level = 0, h } = at[into ?? from[k] ?? from[0]]; Object.assign(at[id], { gone: true, sheet, col, row, level, h }); });
      return item;
    },
    // the open calls are blue, and the one that runs has the colour lane
    paint(lane = GREATER) { calls.forEach(({ ids }, i) => ids.slice(0, given).forEach(id => { at[id].lane = i === calls.length - 1 ? lane : LESS; })); },
    get sheet() { return { cols: Math.max(2, open.most) + first, rows: rows.length, pitch, print: rows.length > 1 ? rows.map((word, row) => [.1, word, row, 1.2]) : [] }; }
  };
  return open;
}
