/* Cutting Ribbons, with no drawing in this file. trace(kind, { list, k }) runs the real algorithm on ribbons of these lengths and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { search: {}, each: {}, join: {}, just: {} };

const searchJava = just => `import java.util.*;

class Solution {
    public int maxLength(int[] ribbons, int k) {§root
        int low = 1, high = Arrays.stream(ribbons).max().getAsInt();§range
        while (low <= high) {§loop
            int mid = low + (high - low) / 2;§mid
            long pieces = 0;
            // What is left of a ribbon is too short, and cannot be joined with another one
            for (int ribbon : ribbons) pieces += ribbon / mid;§cut
${just ? `            // Mistake: a longer piece can give k of them as well
            if (pieces == k) return mid;§just
` : ''}            if (pieces >= k) low = mid + 1;§low
            else high = mid - 1;§high
        }
        // The last length that gave enough pieces, or 0 if there was none
        return high;§ret
    }
}`;
const eachJava = `import java.util.*;

class Solution {
    public int maxLength(int[] ribbons, int k) {§root
        int longest = Arrays.stream(ribbons).max().getAsInt();§range
        for (int length = longest; length > 0; length--) {§loop
            long pieces = 0;
            for (int ribbon : ribbons) pieces += ribbon / length;§cut
            if (pieces >= k) return length;§low
        }
        return 0;§ret
    }
}`;
const joinJava = `import java.util.*;

class Solution {
    public int maxLength(int[] ribbons, int k) {§root
        long sum = Arrays.stream(ribbons).asLongStream().sum();§range
        // Mistake: what is left of one ribbon cannot be joined with another one
        return (int) (sum / k);§ret
    }
}`;
const listing = kind => javaLines(kind === 'each' ? eachJava : kind === 'join' ? joinJava : searchJava(kind === 'just'));

const piecesOf = (list, length) => list.reduce((sum, ribbon) => sum + Math.floor(ribbon / length), 0);

function trace(kind, { list, k }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), longest = Math.max(...list), search = kind === 'search' || kind === 'just';
  let want = longest; while (want && piecesOf(list, want) < k) want--;
  // every ribbon is a bar on a row of its own. It has as many blocks as it is ever cut into, and those that are not needed are hidden at its end
  const LEFT = 1.2, tried = [], cuts = new Map, unit = longest > 12 ? 12 / longest : 1;
  { const see = v => { tried.push(v); return piecesOf(list, v) >= k; };
    if (search) for (let low = 1, high = longest; low <= high;) { const mid = low + Math.trunc((high - low) / 2), enough = see(mid); if (kind === 'just' && piecesOf(list, mid) === k) break; if (enough) low = mid + 1; else high = mid - 1; }
    else if (kind === 'each') { for (let v = longest; v > 0; v--) if (see(v)) break; } else tried.push(Math.max(1, Math.floor(list.reduce((a, b) => a + b) / k)));
    tried.push(Math.max(want, 1)); }
  const most = list.map(ribbon => Math.max(...tried.map(v => Math.floor(ribbon / v) + (ribbon % v ? 1 : 0)), 1));
  const blocks = list.map((ribbon, r) => Array.from({ length: most[r] }, (_, i) => tape.add(ribbon, { sheet: 0, row: r, lane: IN, gone: i > 0, ...span(LEFT + (i ? ribbon * unit - unit : 0), i ? unit : ribbon * unit) }, .5, barShape(unit))));
  const dial = makeDial(tape, 1, search ? ['low', 'mid', 'high', '', 'pieces', 'k'] : ['length', '', 'pieces', 'k']);
  const board = { sheets: [{ name: 'ribbons', cols: LEFT + longest * unit, rows: n, pitch: 1.2, print: list.map((ribbon, r) => [.05, ribbon, r]) }, { ...dial.sheet, start: 1 }] };
  let pieces = 0;
  const step = (lines, say, more) => snap(lines, say, { done: dial.rounds, pieces, ...more });
  // cuts every ribbon into pieces of this length. What is left of it is white
  function cut(length, lane) {
    pieces = piecesOf(list, length);
    list.forEach((ribbon, r) => blocks[r].forEach((id, i) => {
      const whole = Math.floor(ribbon / length), rest = ribbon - whole * length, from = Math.min(i * length, ribbon), size = i < whole ? length : i === whole ? rest : 0;
      Object.assign(at[id], size ? { gone: false, text: size, lane: i < whole ? lane : DONE, ...span(LEFT + from * unit, size * unit) } : { gone: true, ...span(LEFT + (ribbon - 1) * unit, unit) });
    }));
    dial.set('pieces', pieces, lane);
    return blocks.flat().filter(id => !at[id].gone);
  }
  const end = more => { tape.close(all); return { kind, list, k, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, rounds: dial.rounds, ...more }; };
  function finish(answer, line, say) {
    const right = answer === want;
    for (const key of ['range', 'loop']) delete vars[key];
    dial.hide(...['low', 'mid', 'high', 'length'].filter(name => dial.ids[name] !== undefined));
    if (answer) cut(answer, right ? KEPT : BAD); else dial.set('pieces', 0, right ? KEPT : BAD);
    step([line], say, { bad: !right, on: 0 });
    return end({ answer, right });
  }
  const done = () => want ? `Done. The ribbons give ${w(KEPT, count(piecesOf(list, want), 'piece'))} of ${want}, ${want < longest ? `but only ${piecesOf(list, want + 1)} of ${want + 1}` : 'and none of them is longer'}.` : `Done. Even pieces of 1 are fewer than ${k}, so the answer is 0.`;

  step(['root'], `How long can ${k > 1 ? `${k} equal pieces` : 'one piece'} be? The ribbons can be cut, but not joined.`);
  dial.set('k', k, DONE);

  if (kind === 'join') {
    const sum = list.reduce((a, b) => a + b), answer = Math.floor(sum / k), right = answer === want, short = list.filter(ribbon => answer && ribbon % answer);
    vars.range = `sum = ${sum}`;
    dial.set('length', answer, NOW);
    step(['range', 'ret'], `Together, the ribbons are ${sum} long, and ${sum} / ${k} is ${w(NOW, answer)}.`, { on: 1, ids: [dial.ids.length, dial.ids.k] });
    dial.rounds = 1;
    if (!right) {
      const ids = cut(answer, BAD);
      step(['ret'], `But that is only ${w(BAD, count(pieces, 'piece'))}, and not ${k}. What is left of ${short.length === 1 ? short[0] : `${short.length} ribbons`} ${w(BAD, 'cannot be joined')}.`, { bad: true, ids: [...ids, dial.ids.pieces] });
    }
    return finish(answer, 'ret', right ? `Right by luck: ${answer ? short.length ? 'what is left over was too short to matter' : 'nothing is left over' : 'the ribbons are too short for any piece'}.` : `Wrong answer: ${w(BAD, answer)}. The longest that gives ${count(k, 'piece')} is ${want}.`);
  }

  if (kind === 'each') {
    for (let length = longest; length > 0; length--) {
      const bar = tape.open(NOW, 1), enough = piecesOf(list, length) >= k;
      dial.rounds++;
      dial.set('length', length, NOW);
      const ids = cut(length, enough ? KEPT : NOW);
      bar.lane = enough ? KEPT : NOW;
      vars.loop = `length = ${length}`;
      step(['cut', 'loop'], `The ribbons give ${w(enough ? KEPT : NOW, count(pieces, 'piece'))} of ${length}. ${enough ? `That is enough.` : `That is fewer than ${k}, so they have to be shorter.`}`, { ids: [...ids, dial.ids.pieces] });
      tape.close(bar);
      if (enough) return finish(length, 'low', done());
    }
    return finish(0, 'ret', done());
  }

  Object.assign(dial, { low: 1, high: longest });
  dial.to({}); dial.note();
  step(['range'], `A piece can be ${longest > 1 ? `from ${w(KEPT, 1)} up to ${w(KEPT, longest)} long, like the longest ribbon` : 'just 1 long, like the longest ribbon'}.`, { on: 1, ids: [dial.ids.low, dial.ids.high] });
  while (dial.low <= dial.high) {
    const { hit } = dial.round(step, mid => {
      const ids = cut(mid, NOW);
      return { on: 0, say: `${dial.where('')} The ribbons give ${w(NOW, count(pieces, 'piece'))} of that length.`, ids: [...ids, dial.ids.pieces, dial.ids.k] };
    }, mid => {
      if (kind === 'just' && pieces === k) {
        cut(mid, mid === want ? KEPT : BAD);
        const more = piecesOf(list, mid + 1);
        return { lines: ['just'], hit: mid, bad: mid !== want, say: mid === want ? `That is just ${k}, so this version returns ${mid}.` : `That is just ${k}, so this version returns ${mid}. But there ${w(BAD, `${more === 1 ? 'is' : 'are'} ${count(more, 'piece')} of ${mid + 1} as well`)}.` };
      }
      const enough = pieces >= k;
      cut(mid, enough ? KEPT : NOW);
      return { lines: [enough ? 'low' : 'high'], ...enough ? { low: mid + 1 } : { high: mid - 1 }, say: enough ? `${w(KEPT, count(pieces, 'piece'))} ${pieces === 1 ? 'is' : 'are'} ${pieces > k ? 'more than enough' : 'just enough'}, so they can be longer. low goes to ${mid + 1}.` : `${w(NOW, count(pieces, 'piece'))} ${pieces === 1 ? 'is' : 'are'} fewer than ${k}, so they have to be shorter. high goes to ${mid - 1}.` };
    });
    if (hit !== undefined) return finish(hit, 'just', hit === want ? `Right by luck: with ${hit + 1}, there are fewer than ${count(k, 'piece')}.` : `Wrong answer: ${w(BAD, hit)}. Pieces of ${want} are the longest that give ${k}.`);
  }
  return finish(dial.high, 'ret', kind === 'just' ? `Right by luck: no length gave just ${count(k, 'piece')}.` : done());
}
