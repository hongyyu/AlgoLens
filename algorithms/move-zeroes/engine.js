/* Move Zeroes, with no drawing in this file. trace(kind, { list }) runs the real algorithm and records every step on a tape from
   ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { swap: {}, fill: {}, rest: {}, end: {} };

const swapJava = `class Solution {
    public void moveZeroes(int[] nums) {§root
        // The first k numbers are done: no zeros, and in their old order
        int k = 0;§k
        for (int i = 0; i < nums.length; i++) {§loop
            if (nums[i] != 0) {§test
                int num = nums[i];
                nums[i] = nums[k];§swap
                nums[k++] = num;§grow
            }
        }
    }§done
}`;
const fillJava = rest => `class Solution {
    public void moveZeroes(int[] nums) {§root
        // The first k numbers are done: no zeros, and in their old order
        int k = 0;§k
        for (int i = 0; i < nums.length; i++) {§loop
            if (nums[i] != 0) nums[k++] = nums[i];§test
        }
${rest ? `        // Mistake: from k on, what stood there before is still there
` : `        while (k < nums.length) nums[k++] = 0;§fill
`}    }§done
}`;
const endJava = `class Solution {
    public void moveZeroes(int[] nums) {§root
        int left = 0, right = nums.length - 1;§start
        while (left < right) {§loop
            if (nums[left] != 0) left++;§left
            else if (nums[right] == 0) right--;§right
            else {
                // Mistake: the last number jumps over the ones before it
                nums[left++] = nums[right];§swap
                nums[right--] = 0;§zero
            }
        }
    }§done
}`;
const listing = kind => javaLines(kind === 'swap' ? swapJava : kind === 'end' ? endJava : fillJava(kind === 'rest'));

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, n = list.length, nums = [...list], NOW = GREATER, KEPT = LESS, BAD = EQUAL, all = tape.open(IN, 0), rest = list.filter(v => v), want = [...rest, ...Array(n - rest.length).fill(0)];
  const cell = list.map((v, col) => tape.add(v, { col })), board = { sheets: [{ name: 'nums', cols: n, index: true }] };
  let k = 0, read = 0, writes = 0;
  const tag = (name, i, side, lane) => i >= 0 && i < n ? [{ name, cell: [0, i], side, lane }] : [];
  const step = (lines, say, more) => snap(lines, say, { read, writes, trays: { 0: k ? [[KEPT, 0, k]] : [] }, tags: [...tag('i', read - 1, 'up', NOW), ...tag('k', k, 'down', KEPT)], ...more });
  // the first k are blue, what has been read since then is white, and what comes later is plain
  const paint = i => cell.forEach((id, col) => { at[id].lane = col < k ? KEPT : col === i ? NOW : col < i ? DONE : IN; });
  // nums[to] gets a value from somewhere else, so for a moment it is in both places
  function write(to, id) { at[cell[to]].gone = true; Object.assign(at[id], { col: to, gone: false }); cell[to] = id; writes++; }
  function finish() {
    const right = nums.join() === want.join(), off = nums.map((v, i) => v !== want[i]), zeros = n - rest.length;
    for (const key of Object.keys(vars)) delete vars[key];
    cell.forEach((id, i) => { at[id].lane = off[i] ? BAD : nums[i] ? KEPT : DONE; });
    const end = !zeros ? 'There was no zero to move.' : zeros === n ? 'There are only zeros.' : `${rest.length > 1 ? `The ${rest.length} other numbers come` : `${w(KEPT, rest[0])} comes`} first${rest.length > 1 ? ', in their old order' : ''}.`;
    step(['done'], right ? `${kind === 'rest' || kind === 'end' ? 'Right by luck' : 'Done'}. ${end}` : kind === 'rest' ? `Wrong answer: the last ${zeros > 1 ? `${zeros} numbers` : 'number'} should be ${w(BAD, '0')}.` : rest.length > 6 ? 'Wrong answer: the other numbers are not in their old order any more.' : `Wrong answer: the old order was ${showList(rest)}.`, { trays: {}, tags: [], bad: !right });
    tape.close(all);
    return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: nums, right, writes };
  }

  if (kind === 'end') {
    const astray = (() => { const a = [...list]; for (let l = 0, r = n - 1; l < r; ) if (a[l]) l++; else if (!a[r]) r--; else { a[l++] = a[r]; a[r--] = 0; } return a.join() !== want.join(); })(), pair = makePair(tape, 0, cell, { before: KEPT, inside: IN, after: DONE, ends: NOW }), names = more => ({ ...pair.look(), trays: pair.left ? { 0: [[KEPT, 0, pair.left]] } : {}, ...more });
    step(['root'], 'All zeros have to go to the end, and the other numbers have to keep their order.', { tags: [] });
    pair.paint();
    vars.start = `left = 0, right = ${n - 1}`;
    step(['start'], 'This version comes from both ends and swaps zeros with numbers.', names());
    while (pair.left < pair.right) {
      const { left, right } = pair, a = nums[left], b = nums[right], bar = tape.open(a ? KEPT : b ? NOW : IN, 1);
      read = Math.max(read, left + n - right);
      if (a) {
        step(['left', 'loop'], `${w(NOW, a)} is not 0, so it can stay. left goes to ${left + 1}.`, names({ ids: [cell[left]] }));
        pair.left++;
      } else if (!b) {
        step(['right', 'left', 'loop'], `There is a 0 at the end already, so right goes to ${right - 1}.`, names({ ids: [cell[right]] }));
        pair.right--;
      } else {
        const between = nums.slice(left + 1, right).filter(v => v), bad = astray && between.length > 0, zero = cell[left];
        [cell[left], cell[right]] = [cell[right], zero]; [nums[left], nums[right]] = [b, 0];
        at[cell[left]].col = left; at[cell[right]].col = right;
        writes += 2;
        if (bad) { bar.lane = BAD; at[cell[left]].lane = BAD; }
        step(['swap', 'zero', 'loop'], bad ? `${w(BAD, b)} and the 0 change places. But ${between.length > 3 ? `${between.length} numbers` : between.length > 1 ? `${between.slice(0, -1).join(', ')} and ${between.at(-1)}` : between[0]} ${w(BAD, 'came before it')}.` : `${w(NOW, b)} and the 0 change places.`, names({ ids: [cell[left], cell[right]], bad }));
        pair.left++; pair.right--;
      }
      pair.paint();
      vars.start = `left = ${pair.left}, right = ${pair.right}`;
      tape.close(bar);
    }
    read = n;
    return finish();
  }

  step(['root'], 'All zeros have to go to the end, and the other numbers have to keep their order.', { tags: [] });
  vars.k = 'k = 0';
  for (let i = 0; i < n; i++) {
    const v = nums[i], bar = tape.open(v ? KEPT : IN, 1);
    read = i + 1;
    vars.loop = `i = ${i}`;
    paint(i);
    step(['test', 'loop'], v ? `${w(NOW, v)} is not 0, so it ${i === k ? 'belongs' : 'goes'} to place ${k}.` : `Place ${i} has a 0. That is skipped, and k stays at ${k}.`, { ids: [cell[i]] });
    if (v) {
      if (kind === 'swap') {
        [cell[i], cell[k]] = [cell[k], cell[i]]; [nums[i], nums[k]] = [nums[k], v];
        at[cell[i]].col = i; at[cell[k]].col = k;
        writes += 2;
      } else { nums[k] = v; if (i === k) writes++; else write(k, tape.copy(cell[i])); }
      k++;
      paint(i + 1);
      if (i + 1 < n) at[cell[i + 1]].lane = IN;
      vars.k = `k = ${k}`;
      step(kind === 'swap' ? ['grow', 'swap'] : ['test'], i === k - 1 ? `It is there already, and k goes to ${k}.` : kind === 'swap' ? `${w(KEPT, v)} and the 0 at place ${k - 1} change places, and k goes to ${k}.` : `${w(KEPT, v)} is written to place ${k - 1}, and k goes to ${k}.`, { depth: 2, ids: [cell[k - 1], cell[i]] });
    }
    tape.close(bar);
  }
  delete vars.loop;
  if (kind === 'swap') return finish();
  const left = n - k, old = nums.slice(k), many = left > 1 ? `the last ${left} places` : 'the last place';
  if (kind === 'fill' && left) {
    const bar = tape.open(IN, 1);
    for (; k < n; k++) { nums[k] = 0; if (blockValue(tape, cell[k])) write(k, tape.add(0, { col: k, lane: DONE })); else writes++; }
    paint(k);
    cell.slice(n - left).forEach(id => { at[id].lane = DONE; });
    vars.k = `k = ${k}`;
    step(['fill'], `${many[0].toUpperCase()}${many.slice(1)} ${left > 1 ? 'get a 0 each' : 'gets a 0'}. Whatever stood there is not needed any more.`, { ids: cell.slice(n - left), trays: { 0: [[KEPT, 0, n - left]] }, tags: [] });
    tape.close(bar);
  } else if (kind === 'rest' && old.some(v => v)) {
    cell.slice(k).forEach((id, i) => { if (old[i]) at[id].lane = BAD; });
    const still = old.filter(v => v);
    step(['done'], `Nothing is written to ${many}. So ${w(BAD, still.length > 3 ? `${still.length} old numbers` : still.length > 1 ? `${still.slice(0, -1).join(', ')} and ${still.at(-1)}` : still[0])} ${w(BAD, `still ${still.length > 1 ? 'stand' : 'stands'} there`)}.`, { bad: true, ids: cell.slice(k), tags: tag('k', k, 'down', KEPT) });
  }
  return finish();
}
const blockValue = ({ at, blocks }, id) => at[id].text ?? blocks[id].marks[0];
