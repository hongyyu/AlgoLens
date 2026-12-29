/* Sqrt(x), with no drawing in this file. trace(kind, { x }) runs the real algorithm and records every step on a tape from ../shared/board.js.
   listing(kind) is the Java shown beside it. */
const KINDS = { half: {}, newton: {}, small: {}, far: {} };

const halfJava = kind => `class Solution {
    public int mySqrt(int x) {§root
        int low = 0, high = x;§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
${kind === 'small' ? `            // Mistake: the square of a large number does not fit into an int
            if (mid * mid <= x) low = mid + 1;§low` : `            // The square can be too large for an int
            if ((long) mid * mid <= x) low = mid + 1;§low`}
            else high = mid - 1;§high
        }
${kind === 'far' ? `        // Mistake: low is one more than the last number that was small enough
        return low;§ret` : `        // low has gone one past the last number that was small enough, and high is that number
        return high;§ret`}
    }
}`;
const newtonJava = `class Solution {
    public int mySqrt(int x) {§root
        long root = x;§start
        while (root * root > x) {§loop
            // One of root and x / root is too large and the other too small, so try halfway
            root = (root + x / root) / 2;§next
        }
        return (int) root;§ret
    }
}`;
const listing = kind => javaLines(kind === 'newton' ? newtonJava : halfJava(kind));

// numbers that are too large for JavaScript to be exact: a square, and what is left of a number in the 32 bits of an int
const square = v => BigInt(v) * BigInt(v), int = v => Number(BigInt.asIntN(32, BigInt(v)));

function trace(kind, { x }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, small = kind === 'small', newton = kind === 'newton', all = tape.open(IN, 0), want = Math.floor(Math.sqrt(x));
  // x is a bar of a fixed length, and the square is as long as it is in proportion, up to the end of the sheet
  const LEFT = 2.4, LONG = 8, END = 13, digits = String(x).length, wide = digits < 4 ? 1 : 1 + (digits - 3) * .21, bar = barShape(LONG, 5);
  const X = tape.add(x, { row: 0, lane: DONE, ...span(LEFT, LONG) }, .5, bar), SQUARE = tape.add('', { row: 1, gone: true, ...span(LEFT, LONG) }, .5, bar);
  const dial = makeDial(tape, 1, newton ? ['root', 'x / root'] : ['low', 'mid', 'high'], { wide: newton ? Math.max(wide, 1.8) : wide });
  const board = { fence: [.95, 0], sheets: [{ cols: LEFT + END + .1, rows: 2, pitch: 1.15, print: [[.8, 'x', 0, 2.2], [.8, newton ? 'root * root' : 'mid * mid', 1, 2.2]] }, { ...dial.sheet, start: 1 }] };
  let best = newton ? x : '-';
  const step = (lines, say, more) => snap(lines, say, { rounds: dial.rounds, best, line: LEFT + LONG - .03, ...more });
  const draw = (value, lane) => { const text = String(value), room = Math.max(.74, Math.min(14, text.length) * .214 + .16); Object.assign(at[SQUARE], { text, gone: false, lane, ...span(LEFT, Math.min(END, Math.max(room, x ? Number(value) / x * LONG : 0))) }); };
  const end = more => { tape.close(all); return { kind, x, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: dial.rounds, stuck: false, ...more }; };
  function finish(answer, say) {
    const right = answer === want;
    for (const key of ['range', 'start']) delete vars[key];
    draw(square(answer), right ? KEPT : BAD);
    if (newton) { dial.set('root', answer, KEPT); dial.hide('x / root'); } else { dial.set('high', dial.high, kind === 'far' ? DONE : right ? KEPT : BAD); dial.set('low', dial.low, kind === 'far' ? BAD : DONE); }
    best = answer;
    step(['ret'], say, { bad: !right, ids: [X, SQUARE] });
    return end({ answer, right });
  }
  const times = v => `${v} * ${v}`, done = root => `Done. ${times(root)} is ${w(KEPT, root * root)}, but ${times(root + 1)} is ${square(root + 1)}, and that is too much.`;

  step(['root'], x ? `What is the largest number whose square is at most ${x}?` : 'The square of 0 is 0, so there is not much to do.', { on: 0 });
  if (newton) {
    let root = x;
    dial.set('root', root, NOW);
    vars.start = `root = ${root}`;
    draw(square(root), NOW);
    step(['start'], `The first try is ${x} itself. Its square, ${w(NOW, square(root))}, is ${root > 1 ? 'too large' : 'not too large'}.`, { ids: [X, SQUARE] });
    while (root * root > x) {
      const pass = tape.open(NOW, 1), other = Math.floor(x / root), next = Math.floor((root + other) / 2);
      dial.rounds++;
      dial.set('root', root, NOW); dial.set('x / root', other, KEPT);
      step(['loop'], `${w(NOW, root)} is too large. Then ${x} / ${root} is too small: ${w(KEPT, other)}.`, { on: 1, ids: [dial.ids.root, dial.ids['x / root']] });
      best = root = next;
      vars.start = `root = ${root}`;
      dial.set('root', root, NOW);
      draw(square(root), root * root > x ? NOW : KEPT);
      step(['next', 'loop'], `Halfway between them is ${w(NOW, root)}. Its square, ${w(root * root > x ? NOW : KEPT, square(root))}, is ${root * root > x ? 'still too large' : 'small enough'}.`, { on: 0, depth: 2, ids: [X, SQUARE] });
      if (root * root <= x) pass.lane = KEPT;
      tape.close(pass);
    }
    return finish(root, x ? done(root) : `Done. The root of 0 is ${w(KEPT, 0)}.`);
  }

  // with squares in an int, the search can go wrong, or go on for ever once low is larger than the largest int
  const over = v => small ? int(square(v)) : v * v, middle = (low, high) => small ? int(low + Math.trunc(int(high - low) / 2)) : low + Math.trunc((high - low) / 2);
  const outcome = () => { let low = 0, high = x; for (let i = 0; low <= high && i < 99; i++) { const mid = middle(low, high); if (over(mid) <= x) low = int(mid + 1); else high = int(mid - 1); } return high; }, astray = small && outcome() !== want;
  Object.assign(dial, { low: 0, high: x });
  dial.to({}); dial.note();
  step(['range'], x ? `It is a number from ${w(KEPT, 0)} to ${w(KEPT, x)}.` : `low and high are both ${w(KEPT, 0)}.`, { ids: [dial.ids.low, dial.ids.high] });
  while (dial.low <= dial.high) {
    dial.round(step, mid => {
      const fits = !small || over(mid) === mid * mid, value = small ? over(mid) : square(mid);
      draw(value, astray && !fits ? BAD : NOW);
      return { on: 0, bad: astray && !fits, say: fits ? `${dial.where('')} Its square is ${w(NOW, value)}.` : `${dial.where('')} As an int, its square is ${w(astray ? BAD : NOW, value)}.`, ids: [X, SQUARE] };
    }, mid => {
      const up = over(mid) <= x, wrong = up !== mid * mid <= x, fits = !small || over(mid) === mid * mid;
      at[SQUARE].lane = astray && !fits ? BAD : up ? KEPT : NOW;
      if (up && !wrong) best = mid;
      return { lines: [up ? 'low' : 'high'], ...up ? { low: mid + 1 } : { high: mid - 1 }, bad: astray && !fits, say: wrong ? `That is not more than ${x}, so low goes to ${mid + 1}. But ${mid} ${w(BAD, 'is far too large')}.`
        : up ? `That is not more than ${x}, so ${mid} is small enough. low goes to ${mid + 1}.` : `That is more than ${x}, so ${mid} is too large. high goes to ${mid - 1}.` };
    });
    if (dial.low <= 2147483647) continue;
    step(['loop'], `low has passed ${w(BAD, 'the largest int')}. It becomes -2147483648, and the loop never ends.`, { bad: true, ids: [dial.ids.low] });
    return end({ answer: null, right: false, stuck: true });
  }
  if (kind === 'far') {
    step(['ret'], `low has gone one past the last number that was small enough, and this version ${w(BAD, 'returns it')}.`, { bad: true, on: 1, ids: [dial.ids.low, dial.ids.high] });
    return finish(dial.low, `Wrong answer: ${w(BAD, dial.low)}. Its square is ${w(BAD, square(dial.low))}, which is more than ${x}.`);
  }
  return finish(dial.high, small ? dial.high === want ? `Right by luck: ${x < 92682 ? 'no square was too large for an int' : 'what was left of the large squares was too large as well'}.` : `Wrong answer: ${w(BAD, dial.high)}. The square root of ${x} is ${want}.` : x ? done(dial.high) : `Done. The root of 0 is ${w(KEPT, 0)}.`);
}
