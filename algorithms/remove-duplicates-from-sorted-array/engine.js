/* Remove Duplicates from Sorted Array, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a
   tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { write: {}, tree: {}, hash: {}, short: {} };

const writeJava = `class Solution {
    public int removeDuplicates(int[] nums) {§root
        // The first k numbers are the answer, and the very first is always one of them
        int k = 1;§k
        for (int i = 1; i < nums.length; i++) {§loop
            if (nums[i] != nums[k - 1]) nums[k++] = nums[i];§test
        }
        return k;§ret
    }
}`;
const shortJava = `class Solution {
    public int removeDuplicates(int[] nums) {§root
        // The place of the last number of the answer
        int k = 0;§k
        for (int i = 1; i < nums.length; i++) {§loop
            if (nums[i] != nums[k]) nums[++k] = nums[i];§test
        }
        // Mistake: places start at 0, so there is one number more than that
        return k;§ret
    }
}`;
const setJava = hash => `import java.util.*;

class Solution {
    public int removeDuplicates(int[] nums) {§root
${hash ? `        // Mistake: this set gives them back in an order of its own
        Set<Integer> once = new HashSet<>();§set` : `        // It keeps every number once, from the smallest to the largest
        Set<Integer> once = new TreeSet<>();§set`}
        for (int num : nums) once.add(num);§add
        int k = 0;§k
        for (int num : once) nums[k++] = num;§write
        return k;§ret
    }
}`;
const listing = kind => javaLines(kind === 'write' ? writeJava : kind === 'short' ? shortJava : setJava(kind === 'hash'));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nums = [...list], NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), want = [...new Set(list)], sets = kind === 'tree' || kind === 'hash', short = kind === 'short';
  const cell = list.map((v, col) => tape.add(v, { col })), board = { sheets: [{ name: 'nums', cols: n, index: true }, ...sets ? [{ name: 'once', cols: want.length, start: 1 }] : []] };
  let k = 0, read = 0, writes = 0;                    // k is how many numbers of the answer are there, whatever the version calls it
  const tag = (name, i, side, lane) => i >= 0 && i < n ? [{ name, cell: [0, i], side, lane }] : [], place = () => short ? k - 1 : k;
  const step = (lines, say, more) => snap(lines, say, { read, kept: k, trays: { 0: k ? [[KEPT, 0, k]] : [] }, tags: [...sets ? [] : tag('i', read - 1, 'up', NOW), ...k || sets ? tag('k', place(), 'down', KEPT) : []], ...more });
  const paint = i => cell.forEach((id, col) => { at[id].lane = col < k ? KEPT : col === i ? NOW : col < i ? DONE : IN; });
  function write(to, id) { at[cell[to]].gone = true; Object.assign(at[id], { sheet: 0, col: to, row: 0, gone: false }); cell[to] = id; }
  function finish(answer, right, wrong) {
    delete vars.loop; delete vars.k; delete vars.set;
    vars.ret = `${answer}`;
    cell.forEach((id, i) => { at[id].lane = i < k ? right || short || nums[i] === want[i] ? KEPT : BAD : DONE; });
    if (short && k) at[cell[k - 1]].lane = BAD;
    step(['ret'], right ? `${kind === 'hash' ? 'Right by luck: the set had them in order. ' : 'Done. '}${k === 1 ? 'Only one number is there' : `The first ${k} places have every number once`}${k < n && kind !== 'hash' ? ', and the rest does not matter' : ''}.` : wrong, { bad: !right, tags: right && !short ? tag('k', k, 'down', KEPT) : [], ids: cell.slice(0, k) });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: [answer, nums.slice(0, answer)], right, writes };
  }

  step(['root'], 'Equal numbers stand next to each other. Only one of each may stay.', { tags: [] });
  if (!sets) {
    k = 1; read = 1;
    vars.k = short ? 'k = 0' : 'k = 1';
    paint(0);
    step(['k'], short ? `The first number, ${w(KEPT, nums[0])}, always stays. In this version, k is its place.` : `The first number, ${w(KEPT, nums[0])}, always stays. So k starts at 1.`, { ids: [cell[0]], tags: tag('k', place(), 'down', KEPT) });
    for (let i = 1; i < n; i++) {
      const v = nums[i], last = nums[k - 1], fresh = v !== last, bar = tape.open(fresh ? KEPT : IN, 1);
      read = i + 1;
      vars.loop = `i = ${i}`;
      paint(i);
      if (!fresh) step(['test', 'loop'], `${w(NOW, v)} is there already, as the last one that stays. So it is skipped.`, { ids: [cell[k - 1], cell[i]] });
      else {
        const same = i === k;
        step(['test', 'loop'], `${w(NOW, v)} is not ${w(KEPT, last)}, so it is new and ${same ? 'belongs' : 'goes'} to place ${k}.`, { ids: [cell[k - 1], cell[i]] });
        nums[k] = v;
        writes++;
        if (!same) write(k, tape.copy(cell[i]));
        k++;
        vars.k = `k = ${place()}`;
        paint(i + 1);
        if (i + 1 < n) at[cell[i + 1]].lane = IN;
        step(['test'], `${same ? 'It is there already' : `${w(KEPT, v)} is written to place ${k - 1}`}, and k goes to ${place()}.`, { depth: 2, ids: [cell[k - 1]] });
      }
      tape.close(bar);
    }
    if (!short) return finish(k, true);
    step(['ret'], `k is the place of the last one, ${place()}. But with ${w(BAD, 'place 0')}, that makes ${k === 1 ? 'one number' : `${k} numbers`}.`, { bad: true, ids: cell.slice(0, k) });
    return finish(k - 1, false, `Wrong answer: ${w(BAD, k - 1)}. That leaves out ${w(BAD, nums[k - 1])}, the last one.`);
  }

  // the sets: every number goes in once, and then they are written back in the order that the set has
  const map = new Map, order = () => kind === 'tree' ? [...map.keys()] : hashOrder(map.keys(), true), seat = () => order().forEach((v, col) => Object.assign(at[map.get(v)], { sheet: 1, col, gone: false })), astray = kind === 'hash' && hashOrder(want, true).join() !== want.join();
  for (let i = 0; i < n; i++) {
    const v = list[i], fresh = !map.has(v), bar = tape.open(fresh ? KEPT : IN, 1);
    read = i + 1;
    if (fresh) map.set(v, tape.copy(cell[i]));
    seat();
    map.forEach((id, key) => { at[id].lane = key === v ? NOW : IN; });
    cell.forEach((id, col) => { at[id].lane = col === i ? NOW : col < i ? DONE : IN; });
    vars.set = `[${order().join(', ')}]`;
    const next = fresh ? order()[order().indexOf(v) + 1] : undefined;                // only a HashSet puts a larger number before another one
    step(['add'], !fresh ? `${w(NOW, v)} is in the set already, so nothing changes.` : next !== undefined ? `${w(NOW, v)} is new, and this set puts it before ${next}.` : `${w(NOW, v)} is new, so it goes into the set.`, { on: 1, ids: [cell[i], map.get(v)], tags: tag('num', i, 'up', NOW) });
    tape.close(bar);
  }
  cell.forEach(id => { at[id].lane = DONE; });
  const out = order();
  out.forEach((v, col) => {
    const bar = tape.open(KEPT, 1), id = map.get(v), off = astray && v !== want[col];
    map.forEach((other, key) => { at[other].lane = out.indexOf(key) < col ? DONE : IN; });
    nums[col] = v;
    writes++;
    write(col, tape.copy(id));
    k = col + 1;
    vars.k = `k = ${k}`;
    paint(n);
    at[id].lane = off ? BAD : KEPT;
    cell.slice(0, k).forEach((id, i) => { at[id].lane = nums[i] === want[i] ? KEPT : BAD; });
    if (off) bar.lane = BAD;
    const before = out.slice(0, col).find(other => other > v);
    step(['write'], off ? before !== undefined ? `${w(BAD, v)} is written to place ${col}. But ${before}, which is larger, stands before it.` : `${w(BAD, v)} is written to place ${col}. But ${want[col]} ${w(BAD, 'should stand there')}.` : `${w(KEPT, v)} is written to place ${col}.`, { on: 0, ids: [id, cell[col]], bad: off });
    tape.close(bar);
  });
  return finish(k, !astray, `Wrong answer: the ${w(BAD, 'order')} is not right. It should be ${want.length > 6 ? `from ${want[0]} up to ${want.at(-1)}` : showList(want)}.`);
}
