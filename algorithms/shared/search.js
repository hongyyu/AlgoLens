/* For visualizers of binary searches, with board.js. A search has low, mid and high, which its engine changes, and mid is null between the
   rounds. makeHunt() is for a search along a row of blocks, and makeDial() for one after a number that stands nowhere yet.
     range     the line of the code that shows low and high, if there is one, and also() what else that line knows
     show      how a number is written
     deep      true if the whole search is a part of one bar in the timeline, such as a call. Then its rounds are smaller bars below it
     to()      changes low, mid or high, and what is seen of them
     where()   says in words what is in the middle
     round()   is one round of the loop, in two steps. step(lines, say, more) is how the engine records one.
         see(mid)     the first step, with mid in the middle: { say, ids }, and whatever else it needs
         judge(mid)   what follows from that: { lines, say, low, high }, low or high being its new value, and bad if that is a mistake. A blue
                      bar in the timeline is a round after which the search goes on further right, and an amber one after which it goes left
         line, loop   the lines of the code that work out mid, and that start the round
         mid          the place to look at, if that is not the middle, and called its name in the code */
function makeRounds(tape, search, { range = 'range', also = () => '', show = String, deep = false, middle = (low, high) => low + Math.trunc((high - low) / 2) }) {
  return Object.assign(search, {
    rounds: 0, range,
    note() { if (search.range) tape.vars[search.range] = `low = ${show(search.low)}, high = ${show(search.high)}${also()}`; },
    where: (one = 'place') => search.low === search.high ? `Only ${one ? `${one} ` : ''}${show(search.low)} is left.` : `The middle of ${show(search.low)} and ${show(search.high)} is ${show(search.mid)}.`,
    round(step, see, judge, { line = 'mid', loop = 'loop', mid = middle(search.low, search.high), called = 'mid' } = {}) {
      const bar = tape.open(GREATER, deep ? 2 : 1);
      search.rounds++;
      search.to({ mid });
      tape.vars[line] = `${called} = ${show(mid)}`;
      const { say, ...seen } = see(mid);
      step([...new Set([line, loop])], say, { ...deep && { depth: 2 }, ...seen });
      const { lines, say: then, low = search.low, high = search.high, up = low > search.low, ...rest } = judge(mid);
      search.to({ low, high, wrong: !!rest.bad });
      search.note();
      bar.lane = rest.bad ? EQUAL : up ? LESS : GREATER;
      step(lines, then, { ...seen, depth: 2, ...rest });
      tape.close(bar);
      search.to({ mid: null, wrong: false });
      delete tape.vars[line];
      return rest;
    }
  });
}

/* What is still possible is blue, what is ruled out is white, and the one in the middle is amber. ids are the blocks, which stand in the columns
   from col on. The first of them is place number first, and more is how many places behind the last one are possible as well. In a search from
   row to row, each of the ids is a list of the blocks in a row, and wide is how many there are. */
function makeHunt(tape, sheet, ids, { col = 0, row = 0, first = 0, more = 0, wide = 0, ...about } = {}) {
  const inside = i => i !== null && i >= first && i < first + ids.length + more, start = col - first;
  const hunt = makeRounds(tape, { low: first, mid: null, high: first + ids.length - 1 + more, wrong: false }, about);
  return Object.assign(hunt, {
    to(change) { Object.assign(hunt, change); hunt.paint(); },
    paint() { ids.forEach((id, k) => { const i = first + k, lane = i === hunt.mid ? hunt.wrong ? EQUAL : GREATER : i < hunt.low || i > hunt.high ? DONE : LESS; for (const each of [id].flat()) tape.at[each].lane = lane; }); },
    left: () => Math.max(0, hunt.high - hunt.low + 1),                                  // how many places are still possible
    // for a step: a tray under what is possible, and the names over the blocks they belong to, with mid next to its block
    look: () => ({
      trays: hunt.left() ? { [sheet]: [wide ? [LESS, col, col + wide, hunt.low, hunt.high] : [LESS, start + hunt.low, start + hunt.high + 1, row]] } : {},
      tags: ['mid', 'low', 'high'].filter(name => inside(hunt[name])).map(name => ({ name, cell: wide ? [sheet, col, hunt[name]] : [sheet, start + hunt[name], row], side: 'up', lane: name === 'mid' ? GREATER : LESS, tier: name === 'mid' ? 0 : 1 }))
    })
  });
}

/* low, mid and high have a cell each on a sheet of their own, and so has whatever else is found out in a round. names are all of these, and an
   empty one leaves a gap. wide is how many columns a cell has, for long numbers. When mid becomes low or high, its block goes there. */
function makeDial(tape, sheet, names, { wide = 1, ...about } = {}) {
  const { at } = tape, ids = {}, { show = String } = about, seat = name => names.indexOf(name) * wide + (wide - 1) / 2, shape = wide > 1 ? { w: wide - .26, long: (wide - .26) / .6 } : {};
  for (const name of names) if (name) ids[name] = tape.add('', { sheet, col: seat(name), gone: true }, .5, shape);
  const dial = makeRounds(tape, { low: 0, mid: null, high: 0, wrong: false }, about);
  return Object.assign(dial, {
    ids, sheet: { cols: names.length * wide, print: names.flatMap(name => name ? [[seat(name), name, undefined, Math.min(wide, 1.6)]] : []) },
    set(name, value, lane = IN) { Object.assign(at[ids[name]], { text: typeof value === 'number' ? show(value) : value, lane, col: seat(name), gone: false }); },
    hide(...gone) { for (const name of gone) at[ids[name]].gone = true; },
    to(change) {
      const { mid } = dial, end = mid === null ? null : ['low', 'high'].find(name => name in change && change[name] !== dial[name]);
      Object.assign(dial, change);
      if (end) { [ids[end], ids.mid] = [ids.mid, ids[end]]; at[ids.mid].gone = true; }
      for (const name of ['low', 'high']) dial.set(name, dial[name], LESS);
      if (dial.mid !== null && !end) dial.set('mid', dial.mid, dial.wrong ? EQUAL : GREATER); else dial.hide('mid');
      if (end && dial.wrong) at[ids[end]].lane = EQUAL;
    },
    look: () => ({ trays: { [sheet]: [[LESS, names.indexOf('low') * wide, (names.indexOf('high') + 1) * wide]] }, tags: [] })
  });
}
