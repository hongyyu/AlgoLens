/* Open the Lock, with no drawing in this file. trace(kind, { list, target }) runs the real algorithm on a lock with two wheels, its dead ends and the
   code that opens it, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it, which is right for any
   number of wheels. */
const KINDS = { queue: {}, both: {}, edge: {}, alone: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public int openLock(String[] deadends, String target) {§root
        String start = "0".repeat(target.length());§start
        // A dead end counts as seen, so the lock never goes there
        Set<String> seen = new HashSet<>(Arrays.asList(deadends));§seen
        if (!seen.add(start)) return -1;§stuck
        Queue<String> queue = new ArrayDeque<>();§queue
        queue.add(start);§first
        for (int turns = 0; !queue.isEmpty(); turns++) {§loop
            for (int size = queue.size(); size > 0; size--) {§for
                String code = queue.remove();§take
                if (code.equals(target)) return turns;§ret
                for (int i = 0; i < code.length(); i++) {§each
${kind === 'edge' ? `                    for (int turn : new int[] { 1, -1 }) {§turn
                        int digit = code.charAt(i) - '0' + turn;§digit
                        // Mistake: a wheel also turns from 0 to 9, and from 9 to 0
                        if (digit < 0 || digit > 9) continue;§edge` : `                    // Going on by 9 is the same as going back by 1
                    for (int turn : new int[] { 1, 9 }) {§turn
                        int digit = (code.charAt(i) - '0' + turn) % 10;§digit`}
                        String next = code.substring(0, i) + digit + code.substring(i + 1);§next
                        if (seen.add(next)) queue.add(next);§add
                    }
                }
            }
        }
        return -1;§none
    }
}`;
const bothJava = `import java.util.*;

class Solution {
    public int openLock(String[] deadends, String target) {§root
        String start = "0".repeat(target.length());§start
        Set<String> seen = new HashSet<>(Arrays.asList(deadends));§seen
        if (seen.contains(start)) return -1;§stuck
        if (start.equals(target)) return 0;§same
        Set<String> near = Set.of(start), far = Set.of(target);§ends
        for (int turns = 1; !near.isEmpty(); turns++) {§loop
            seen.addAll(near);§gone
            Set<String> found = new HashSet<>();§found
            for (String code : near) {§take
                for (int i = 0; i < code.length(); i++) {§each
                    for (int turn : new int[] { 1, 9 }) {§turn
                        int digit = (code.charAt(i) - '0' + turn) % 10;§digit
                        String next = code.substring(0, i) + digit + code.substring(i + 1);§next
                        if (far.contains(next)) return turns;§ret
                        if (!seen.contains(next)) found.add(next);§add
                    }
                }
            }
            // The side with fewer codes goes on
            near = found.size() <= far.size() ? found : far;§swap
            far = near == found ? far : found;§other
        }
        return -1;§none
    }
}`;
const aloneJava = `class Solution {
    public int openLock(String[] deadends, String target) {§root
        int turns = 0;§turns
        for (char c : target.toCharArray()) {§each
            int digit = c - '0';§digit
            // Mistake: this never looks at the dead ends, and they can be in the way
            turns += Math.min(digit, 10 - digit);§add
        }
        return turns;§ret
    }
}`;
const listing = kind => javaLines(kind === 'both' ? bothJava : kind === 'alone' ? aloneJava : queueJava(kind));

const START = '00';
// the codes one turn away, in the order in which Java comes to them. Without the way round, a wheel stops at 0 and at 9
const turned = (code, round = true) => [0, 1].flatMap(i => [1, -1].flatMap(turn => { const digit = +code[i] + turn; return round || digit >= 0 && digit < 10 ? [code.slice(0, i) + (digit + 10) % 10 + code.slice(i + 1)] : []; }));
// how many turns the lock needs, or -1
function fewest(list, target, round = true) {
  const far = new Map(list.includes(START) ? [] : [[START, 0]]);
  for (const [code, turns] of far) for (const next of turned(code, round)) if (!far.has(next) && !list.includes(next)) far.set(next, turns + 1);
  return far.get(target) ?? -1;
}

function trace(kind, { list, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), both = kind === 'both', edge = kind === 'edge', alone = kind === 'alone', want = fewest(list, target);
  const answer = alone ? [...target].reduce((sum, digit) => sum + Math.min(+digit, 10 - digit), 0) : edge ? fewest(list, target, false) : want, right = answer === want;
  const rows = Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => list.includes(`${r}${c}`) ? 'x' : '')), grid = makeGrid(tape, 0, rows, { high: mark => mark ? TALL : FLAT }), cellOf = code => grid.at(+code[0], +code[1]), idOf = code => cellOf(code).id, queue = alone ? null : makeQueue(tape, 1, { high: FLAT, across: 10 });
  const board = { close: 26, sheets: [{ name: 'codes', ...grid.sheet }, ...alone ? [] : [{ name: both ? 'near' : 'queue', cols: 10, pitch: 1.04, start: 1 }]] }, tags = [...target === START ? [] : [{ name: 'start', id: idOf(START), side: 'up', lane: IN }], { name: 'target', id: idOf(target), side: 'up', lane: IN }];
  const known = new Map, from = new Map([[START, null]]), after = new Map([[target, null]]);
  let turns = 0;
  const step = (lines, say, more) => snap(lines, say, { seen: known.size, turns, tags, ...more }), paint = () => { grid.cells.forEach(({ id }) => { at[id].lane = IN; }); known.forEach((_, code) => { at[idOf(code)].lane = DONE; }); }, colour = (codes, lane) => codes.forEach(code => { at[idOf(code)].lane = lane; });
  const reach = (code, v) => { known.set(code, v); grid.write(cellOf(code), v); }, listed = (codes, lane = KEPT) => codes.length > 4 ? w(lane, count(codes.length, 'new code')) : codes.map(code => w(lane, code)).join(' ');
  function finish(lines, path = []) {
    for (const key of Object.keys(vars)) delete vars[key];
    paint();
    colour(path, right ? KEPT : BAD);
    vars[lines[0]] = `${answer}`;
    turns = Math.max(0, answer);
    const short = right ? answer < 0 ? `${edge || alone ? 'Right by luck: no' : 'Done. No'} way leads to ${target}, so the answer is -1.` : `${edge ? 'Right by luck: no wheel had to turn past 0. ' : alone ? 'Right by luck: no dead end was in the way. ' : 'Done. '}The lock opens after ${w(KEPT, count(answer, 'turn'))}.`
      : `Wrong answer: ${answer < 0 ? `this version finds ${w(BAD, 'no way')}` : w(BAD, answer)}${want < 0 ? `. But no way leads to ${target}, so it is -1.` : `, but ${count(want, 'turn is', 'turns are')} enough.`}`;
    step(lines, !right && alone && want >= 0 ? `Wrong answer: ${w(BAD, answer)}. With the dead ends, the lock needs ${count(want, 'turn')}.` : short, { bad: !right, ids: path.length ? path.map(idOf) : null });
    tape.close(whole);
    if (queue) board.sheets[1].rows = Math.max(1, Math.ceil(queue.most / 10));
    return { kind, list, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, seen: known.size };
  }
  const pathTo = (code, way) => code ? [...pathTo(way.get(code), way), code] : [];

  step(['root'], 'The first wheel is on the left, the second one in front. One turn goes to a cell beside it.');

  if (alone) {
    const spin = (digit, back) => Array.from({ length: Math.min(digit, 10 - digit) }, (_, k) => back ? 9 - k : k + 1), path = [START];
    [...target].forEach((c, i) => {
      const digit = +c, back = 10 - digit < digit, few = Math.min(digit, 10 - digit), bar = tape.open(NOW, 1), last = i === 1 && !right, before = path.at(-1), way = spin(digit, back).map(d => i ? before[0] + d : d + before[1]);
      turns += few;
      path.push(...way);
      paint();
      colour(path, KEPT); colour(way, NOW);
      if (last) { bar.lane = BAD; colour(list, BAD); }
      vars.each = `c = ${c}`; vars.turns = `turns = ${turns}`;
      step(['add', 'digit', 'each'], last ? list.includes(START) ? `That makes ${count(turns, 'turn')}. But the start is ${w(BAD, 'a dead end itself')}, so the lock cannot turn at all.` : `That makes ${count(turns, 'turn')}. But every way with so few turns ${w(BAD, 'runs into a dead end')}.`
        : `The ${i ? 'second' : 'first'} wheel has to get to ${w(NOW, c)}. ${few ? `It is ${w(NOW, count(few, 'turn'))} ${back ? 'back' : 'on'}, and ${count(10 - few, 'turn')} the other way round.` : 'It is there already.'}`, { bad: last, ids: [...path, ...last ? list : []].map(idOf) });
      tape.close(bar);
    });
    paint();
    return finish(['ret'], path);
  }

  if (list.includes(START)) { at[idOf(START)].lane = DONE; return finish(['stuck']); }

  if (both) {
    if (target === START) { reach(START, 0); return finish(['same'], [START]); }
    let sides = [{ codes: [START], way: from, far: 0 }, { codes: [target], way: after, far: 0 }];
    const seen = new Set(list), show = () => { vars.ends = sides.map(({ codes }, i) => `${i ? 'far' : 'near'} = ${codes.length > 6 ? `${codes.length} codes` : `[${codes.join(', ')}]`}`).join(', '); }, fill = () => { while (queue.size) queue.shift(); sides[0].codes.forEach(code => queue.push(idOf(code), code, { lane: KEPT, mark: code })); };
    let bar = tape.open(KEPT, 1);
    reach(START, 0); reach(target, 0);
    fill(); paint(); colour([START, target], KEPT); show();
    step(['ends', 'seen'], `One search starts at ${w(KEPT, START)} and another one at ${w(KEPT, target)}. In the middle, they meet.`, { ids: [idOf(START), idOf(target)] });
    tape.close(bar);
    for (turns = 1; sides[0].codes.length; turns++) {
      const [near, far] = sides, found = [];
      let meet = null;
      near.codes.forEach(code => seen.add(code));
      bar = tape.open(NOW, 1);
      const way = new Map;
      for (const code of near.codes) for (const next of turned(code)) { if (far.codes.includes(next)) { meet ||= [code, next]; } else if (!seen.has(next) && !way.has(next)) { way.set(next, code); found.push(next); } }
      paint();
      colour(far.codes, KEPT); colour(near.codes, NOW);
      queue.items.forEach(({ id }) => { at[id].lane = NOW; });
      vars.loop = `turns = ${turns}`;
      show();
      if (meet) {
        const [first, second] = near.way === from ? meet : meet.toReversed();
        step(['ret', 'next', 'turn', 'each', 'take', 'loop'], `One turn from ${w(NOW, meet[0])} is ${w(KEPT, meet[1])}, and there the two searches meet.`, { ids: meet.map(idOf) });
        tape.close(bar);
        return finish(['ret'], [...pathTo(first, from), ...pathTo(second, after).reverse()]);
      }
      near.far++;
      found.forEach(next => { near.way.set(next, way.get(next)); reach(next, near.far); });
      colour(found, KEPT);
      const swap = found.length > far.codes.length, grown = { codes: found, way: near.way, far: near.far };
      step([...found.length ? ['add', 'next'] : ['next'], 'turn', 'each', 'take', 'gone', 'loop'], found.length ? `From ${near.codes.length > 4 ? w(NOW, count(near.codes.length, 'code')) : listed(near.codes, NOW)}, one turn goes to ${listed(found)}. ${swap ? 'The other side has fewer, so it is next.' : ''}`.trim() : `From ${near.codes.length > 4 ? w(NOW, count(near.codes.length, 'code')) : listed(near.codes, NOW)}, no turn goes anywhere new.`, { ids: [...near.codes, ...found].map(idOf) });
      sides = swap ? [far, grown] : [grown, far];
      fill();
      tape.close(bar);
    }
    return finish(['none']);
  }

  const show = () => { vars.queue = queue.size > 8 ? `${queue.size} codes` : `[${queue.items.map(({ item }) => item).join(', ')}]`; }, add = (code, v) => { reach(code, v); return queue.push(idOf(code), code, { lane: KEPT, mark: code }); };
  let bar = tape.open(KEPT, 1), told = false;
  add(START, 0);
  colour([START], KEPT);
  show();
  step(['first', 'queue', 'stuck', 'seen', 'start'], `The lock starts at ${w(KEPT, START)}, which joins the queue. The ${list.length === 1 ? 'dead end counts' : 'dead ends count'} as seen.`, { ids: [idOf(START), ...queue.ids] });
  tape.close(bar);
  for (; queue.size; turns++) {
    const now = queue.items.map(({ item }) => item), next = [], hit = now.indexOf(target), codes = hit < 0 ? now : now.slice(0, hit + 1);
    bar = tape.open(KEPT, 1);
    for (const code of codes) { queue.shift(); if (code !== target) for (const other of turned(code, !edge)) if (!known.has(other) && !list.includes(other)) { from.set(other, code); add(other, turns + 1); next.push(other); } }
    const odd = edge && !right && !told ? codes.flatMap(code => turned(code).filter(other => !turned(code, false).includes(other) && !known.has(other) && !list.includes(other)).map(other => [code, other]))[0] : null;
    paint();
    colour(now.slice(codes.length), KEPT); colour(next, KEPT); colour(codes, hit < 0 ? NOW : DONE);
    if (hit >= 0) colour([target], NOW);
    vars.loop = `turns = ${turns}`; vars.take = `code = ${codes.at(-1)}`;
    show();
    if (hit >= 0) {
      step(['ret', 'take', 'for', 'loop'], `${w(NOW, target)} is the target, and it leaves the queue after ${w(NOW, count(turns, 'turn'))}.`, { ids: [idOf(target)] });
      tape.close(bar);
      return finish(['ret'], pathTo(target, from));
    }
    if (odd) { told = true; bar.lane = BAD; colour([odd[1]], BAD); }
    const lead = `${codes.length > 4 ? w(NOW, count(codes.length, 'code')) : codes.map(code => w(NOW, code)).join(' ')} ${codes.length === 1 ? 'is' : 'are'} ${count(turns, 'turn')} away`;
    step([...odd ? ['edge'] : [], ...next.length ? ['add', 'next'] : ['next'], 'digit', 'turn', 'each', 'take', 'for', 'loop'], odd ? `One turn from ${w(NOW, odd[0])} is ${w(BAD, odd[1])}, because ${w(BAD, 'a wheel goes round')}. But this version does not go there.`
      : `${lead}. ${next.length ? `One turn further, ${listed(next)} ${next.length === 1 ? 'joins' : 'join'} the queue.` : 'Nothing new is one turn further.'}`, { ids: [...codes, ...next, ...odd ? [odd[1]] : []].map(idOf), bad: !!odd });
    tape.close(bar);
  }
  return finish(['none']);
}
