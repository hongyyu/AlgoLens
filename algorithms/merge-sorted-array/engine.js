/* Merge Sorted Array, with no drawing in this file. trace(kind, { list, other }) runs the real algorithm on nums1, which has as many free places
   at its end as nums2 has numbers, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { back: {}, copy: {}, front: {}, rest: {} };

const backJava = rest => `class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {§root
        int i = m - 1, j = n - 1;§start
${rest ? `        // Mistake: once nums1 is used up, the rest of nums2 still has to come over
        for (int k = m + n - 1; i >= 0 && j >= 0; k--) {§loop
            if (nums1[i] > nums2[j]) nums1[k] = nums1[i--];§one` : `        // The end of nums1 is free, so the largest number goes there first
        for (int k = m + n - 1; j >= 0; k--) {§loop
            if (i >= 0 && nums1[i] > nums2[j]) nums1[k] = nums1[i--];§one`}
            else nums1[k] = nums2[j--];§two
        }
    }
}`;
const frontJava = copy => `${copy ? `import java.util.*;

` : ''}class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {§root
${copy ? `        // With a copy of its numbers, nums1 can be filled from the front
        int[] first = Arrays.copyOf(nums1, m);§copy` : `        // Mistake: from the front, it writes over numbers of nums1 that were not read yet`}
        int i = 0, j = 0;§start
        for (int k = 0; k < m + n; k++) {§loop
            if (j == n || i < m && ${copy ? 'first' : 'nums1'}[i] <= nums2[j]) nums1[k] = ${copy ? 'first' : 'nums1'}[i++];§one
            else nums1[k] = nums2[j++];§two
        }
    }
}`;
const listing = kind => javaLines(kind === 'back' || kind === 'rest' ? backJava(kind === 'rest') : frontJava(kind === 'copy'));

function trace(kind, { list, other }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = other.length, m = list.length - n, size = m + n, NOW = GREATER, KEPT = LESS, BAD = EQUAL, back = kind === 'back' || kind === 'rest', copied = kind === 'copy', all = tape.open(IN, 0);
  const want = [...list.slice(0, m), ...other].sort((a, b) => a - b), TWO = copied ? 2 : 1, wide = Math.max(size, 4);
  const board = { sheets: [{ name: 'nums1', cols: size, index: true }, ...copied ? [{ name: 'first', cols: wide, start: 1 }] : [], { name: 'nums2', cols: wide }] };
  const nums1 = [...list], cell = list.map((v, col) => tape.add(v, { sheet: 0, col, lane: col < m ? IN : DONE })), two = other.map((v, col) => tape.add(v, { sheet: TWO, col })), first = [];
  let i = back ? m - 1 : 0, j = back ? n - 1 : 0, done = 0;
  const from = copied ? first : cell;                 // where the numbers of nums1 are read
  const more = () => ({ one: back ? i >= 0 : i < m, two: back ? j >= 0 : j < n });
  const tags = k => { const left = more(); return [...left.one ? [{ name: 'i', cell: [copied ? 1 : 0, i], side: 'up', lane: IN }] : [], ...left.two ? [{ name: 'j', cell: [TWO, j], side: 'up', lane: IN }] : [], ...k === undefined ? [] : [{ name: 'k', cell: [0, k], side: 'down', lane: KEPT }]]; };
  const step = (lines, say, more) => snap(lines, say, { done, extra: copied ? first.length : 0, ...more });
  // what stands in nums1 can go on being read until something is written over it
  const paint = () => {
    const left = more(), read = p => back ? p > i : p < i;
    if (!copied) cell.forEach((id, p) => { if (p < m && at[id].lane !== KEPT && at[id].lane !== BAD) at[id].lane = read(p) ? DONE : IN; });
    first.forEach((id, p) => { at[id].lane = read(p) ? DONE : IN; });
    two.forEach((id, p) => { at[id].lane = (back ? p > j : p < j) ? DONE : IN; });
    if (left.one && first.length === (copied ? m : 0) && ![KEPT, BAD].includes(at[from[i]].lane)) at[from[i]].lane = NOW;
    if (left.two) at[two[j]].lane = NOW;
  };
  const values = () => { vars.start = `i = ${i}, j = ${j}`; vars.root = `[${nums1.join(', ')}]`; };
  function finish(say, good) {
    const right = nums1.join() === want.join();
    cell.forEach((id, p) => { at[id].lane = nums1[p] === want[p] ? KEPT : BAD; });
    two.forEach((id, p) => { at[id].lane = kind === 'rest' && p <= j ? BAD : DONE; });
    first.forEach(id => { at[id].lane = DONE; });
    done = right ? size : done;
    delete vars.loop;
    step(['loop'], right ? good : say, { ids: cell, bad: !right });
    tape.close(all);
    return { kind, list, other, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: nums1, right, m, n, extra: copied ? m : 0 };
  }

  paint();
  step(['root', 'start'], !n ? 'nums2 is empty, so nums1 has all of the numbers already.' : back ? `nums1 has ${count(m, 'number')} and ${count(n, 'free place')} at its end. The largest number goes there first.` : copied ? `nums1 has ${count(m, 'number')} and ${count(n, 'free place')} at its end.` : 'This version fills nums1 from the front, with the smallest number first.');
  if (copied) {
    cell.slice(0, m).forEach((id, p) => { const copy = tape.copy(id); first.push(copy); Object.assign(at[copy], { sheet: 1, col: p, gone: false }); });
    cell.forEach(id => { at[id].lane = DONE; });
    paint();
    vars.copy = `[${list.slice(0, m).join(', ')}]`;
    step(['copy'], m ? `The ${m > 1 ? `${m} numbers are` : 'number is'} copied, so nothing is lost when nums1 is written over.` : 'There is nothing to copy.', { on: 1, ids: first.length ? first : null });
  }
  values();
  for (let k = back ? size - 1 : 0; back ? kind === 'rest' ? i >= 0 && j >= 0 : j >= 0 : k < size; k += back ? -1 : 1) {
    const left = more(), read = copied ? list.slice(0, m) : nums1, x = left.one ? read[i] : null, y = left.two ? other[j] : null;
    const one = back ? left.one && x > y : !left.two || left.one && x <= y, v = one ? x : y, rest = one ? y : x, source = one ? from[i] : two[j], bar = tape.open(one ? KEPT : NOW, 1);
    if (one) i += back ? -1 : 1; else j += back ? -1 : 1;
    // a number that is written over before it was read
    const lost = !copied && !back && k < m && k >= i && nums1[k] !== v ? nums1[k] : null;
    if (source !== cell[k]) { const id = tape.copy(source, v); at[cell[k]].gone = true; Object.assign(at[id], { sheet: 0, row: 0, col: k, gone: false, text: undefined }); cell[k] = id; }
    nums1[k] = v;
    done++;
    at[cell[k]].lane = lost === null ? KEPT : BAD;
    paint();
    vars.loop = `k = ${k}`;
    values();
    const than = v === rest ? 'equal to' : back ? 'larger than' : 'smaller than', why = rest === null || rest === undefined ? `${one ? 'nums2' : 'nums1'} is used up, so ${w(lost === null ? KEPT : BAD, v)} goes` : `${w(lost === null ? KEPT : BAD, v)} is ${than} ${lost === null ? w(NOW, rest) : rest}, so it goes`;
    step([one ? 'one' : 'two', 'loop'], lost === null ? `${why} to place ${k}.` : `${why} to place ${k}. But the ${w(BAD, lost)} there was not read yet.`, { tags: tags(k), ids: [cell[k], ...more().one ? [from[i]] : [], ...more().two ? [two[j]] : []], bad: lost !== null });
    tape.close(bar);
  }
  const missing = other.slice(0, j + 1), rest = count(i + 1, 'number');
  if (kind === 'rest') {
    if (nums1.join() !== want.join()) {
      two.slice(0, j + 1).forEach(id => { at[id].lane = BAD; });
      delete vars.loop;
      step(['loop'], `${m ? 'nums1 is used up' : 'nums1 has no numbers'}, so the loop ends. But ${missing.length > 1 ? `${w(BAD, `${missing.length} numbers`)} are` : `${w(BAD, missing[0])} is`} still in nums2.`, { on: 1, ids: two.slice(0, j + 1), bad: true });
    }
    return finish(`Wrong answer: the first ${missing.length > 1 ? `${missing.length} places` : 'place'} of nums1 ${missing.length > 1 ? 'were' : 'was'} ${w(BAD, 'never filled')}.`, `Right by luck: ${n ? j < 0 ? 'nums2 was used up first' : 'what was left out makes no difference' : 'nums2 is empty'}.`);
  }
  if (back) return finish('', `Done. ${n ? 'nums2 is used up' : 'nums2 is empty'}${i >= 0 ? `, and the first ${i ? `${rest} of nums1 stand` : 'number of nums1 stands'} in the right place already` : ', and every number is in its place'}.`);
  const gone = nums1.reduce((left, v) => { const p = left.indexOf(v); return p < 0 ? left : left.filter((_, k) => k !== p); }, want);
  return finish(`Wrong answer: ${gone.length === 1 ? `${w(BAD, gone[0])} is gone, because it was` : `${w(BAD, `${gone.length} numbers`)} are gone, because they were`} written over before ${gone.length === 1 ? 'it was' : 'they were'} read.`, copied ? 'Done. Every number is in its place.' : `Right by luck: nothing was written over before it was read.`);
}
