/* Sequence Reconstruction, with no drawing in this file. trace(kind, { nums, list }) runs the real algorithm on an order of the numbers from 1 to n and
   on shorter sequences that fit it, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, pairs: {}, any: {}, whole: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public boolean sequenceReconstruction(int[] nums, List<List<Integer>> sequences) {§root
        int n = nums.length;
        // Which numbers come right after each one
        List<Set<Integer>> after = new ArrayList<>();§after
        for (int i = 0; i <= n; i++) after.add(new HashSet<>());
        int[] needs = new int[n + 1];§needs
        for (List<Integer> sequence : sequences) {§read
            for (int i = 1; i < sequence.size(); i++) {§side
                // A pair that is in two sequences only counts once
                if (after.get(sequence.get(i - 1)).add(sequence.get(i))) needs[sequence.get(i)]++;§arrow
            }
        }
        Queue<Integer> queue = new ArrayDeque<>();§queue
        for (int num = 1; num <= n; num++) {§start
            if (needs[num] == 0) queue.add(num);§free
        }
        int place = 0;§place
        while (!queue.isEmpty()) {§loop
${kind === 'any' ? '' : `            // With two of them here, either one could be the next
            if (queue.size() > 1) return false;§two
`}            int num = queue.remove();§take
${kind === 'any' ? `            // Mistake: this order fits, but there may be others that fit as well
` : ''}            if (nums[place++] != num) return false;§other
            for (int next : after.get(num)) {§each
                if (--needs[next] == 0) queue.add(next);§add
            }
        }
        return place == n;§ret
    }
}`;
const pairsJava = `import java.util.*;

class Solution {
    public boolean sequenceReconstruction(int[] nums, List<List<Integer>> sequences) {§root
        int[] place = new int[nums.length + 1];§place
        for (int i = 0; i < nums.length; i++) place[nums[i]] = i;§put
        // Whether the number at each place is fixed to the one before it
        boolean[] fixed = new boolean[nums.length];§fixed
        int missing = nums.length - 1;§missing
        for (List<Integer> sequence : sequences) {§read
            for (int i = 1; i < sequence.size(); i++) {§side
                int a = place[sequence.get(i - 1)], b = place[sequence.get(i)];§two
                // Between these two, there is room for others
                if (a + 1 != b || fixed[b]) continue;§skip
                fixed[b] = true;§mark
                missing--;§less
            }
        }
        return missing == 0;§ret
    }
}`;
const wholeJava = `import java.util.*;

class Solution {
    public boolean sequenceReconstruction(int[] nums, List<List<Integer>> sequences) {§root
        for (List<Integer> sequence : sequences) {§read
            // Mistake: shorter sequences can also fix the order together
            if (sequence.size() == nums.length) return true;§all
        }
        return false;§ret
    }
}`;
const listing = kind => javaLines(kind === 'pairs' ? pairsJava : kind === 'whole' ? wholeJava : queueJava(kind));

function trace(kind, { nums, list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), n = nums.length, any = kind === 'any', graphic = kind === 'queue' || any, place = new Map(nums.map((v, i) => [v, i]));
  // the arrows, each once, from numbers that stand side by side in a sequence
  const arrows = [...new Map(list.flatMap(sequence => sequence.slice(1).map((v, i) => [`${sequence[i]} ${v}`, [sequence[i], v]]))).values()], gap = nums.findIndex((v, i) => i && !arrows.some(([a, b]) => a === nums[i - 1] && b === v)), want = gap < 0, text = sequence => `[${sequence.join(',')}]`;
  let seen = 0, fixed = 0, answer = null;
  const finish = (value, lines, say, more, sheets) => {
    for (const key of Object.keys(vars)) delete vars[key];
    answer = value;
    const right = value === want;
    vars[lines[0]] = String(value);
    more.step(lines, right ? say : `Wrong answer: ${w(BAD, value)}. ${want ? 'No other order fits all sequences.' : `${nums[gap - 1]} and ${nums[gap]} could also change places.`}`, { bad: !right, ...more.how });
    tape.close(whole);
    return { kind, nums, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board: { close: 22, sheets }, answer, right };
  };

  if (!graphic) {
    const LONG = Math.max(...list.map(({ length }) => length), 1), SPACE = 1.6, wide = Math.max((n - 1) * SPACE + 1, LONG), shift = (wide - (n - 1) * SPACE - 1) / 2, ids = nums.map((v, i) => tape.add(v, { sheet: 0, col: shift + i * SPACE })), rows = list.map((sequence, row) => sequence.map((v, col) => tape.add(v, { sheet: 1, row, col }))), joined = new Map;
    const step = (lines, say, more) => snap(lines, say, { seen, fixed, edges: [...joined].map(([i, lane]) => [ids[i - 1], ids[i], lane, true]), ...more }), sheets = [{ name: 'nums', cols: wide, print: nums.map((_, i) => [shift + i * SPACE, i]) }, { name: 'sequences', cols: wide, rows: list.length, pitch: 1.05 }];
    const quiet = () => { ids.forEach(id => { at[id].lane = IN; }); rows.forEach((row, r) => row.forEach(id => { at[id].lane = r < seen ? DONE : IN; })); joined.forEach((_, i) => joined.set(i, KEPT)); };
    const end = (value, lines, say) => { quiet(); if (value === want && value) ids.forEach(id => { at[id].lane = KEPT; }); if (!want) [gap - 1, gap].forEach(i => { at[ids[i]].lane = value ? BAD : NOW; }); return finish(value, lines, say, { step }, sheets); };
    step(['root'], 'Is nums the only order that fits all sequences? They say which number comes before which.');
    if (kind === 'whole') {
      for (const [r, sequence] of list.entries()) {
        const bar = tape.open(KEPT, 1), all = sequence.length === n, last = r === list.length - 1, odd = last && !all && want;
        quiet();
        rows[r].forEach(id => { at[id].lane = odd ? BAD : NOW; });
        sequence.forEach(v => { at[ids[place.get(v)]].lane = odd ? BAD : NOW; });
        seen++;
        if (odd) bar.lane = BAD;
        vars.read = `sequence = ${text(sequence)}`;
        step([...all ? ['all'] : [], 'read'], all ? `${w(NOW, text(sequence))} has all ${count(n, 'number')}, so this version is sure.` : odd ? `${w(BAD, text(sequence))} does not have all ${n} numbers either. But ${w(BAD, 'together')}, they leave no choice.` : `${w(NOW, text(sequence))} has ${count(sequence.length, 'number')} of ${n}, which is not enough for this version.`, { on: 1, bad: odd, ids: [...rows[r], ...sequence.map(v => ids[place.get(v)])] });
        tape.close(bar);
        if (all) return end(true, ['all'], 'Right by luck: one of the sequences has all numbers.');
      }
      return end(false, ['ret'], `Right by luck: ${nums[gap - 1]} and ${nums[gap]} could also change places.`);
    }
    let missing = n - 1;
    for (const [r, sequence] of list.entries()) {
      const bar = tape.open(KEPT, 1);
      if (sequence.length < 2) {
        quiet();
        rows[r].forEach(id => { at[id].lane = NOW; });
        seen++;
        vars.read = `sequence = ${text(sequence)}`; vars.missing = `missing = ${missing}`;
        step(['side', 'read'], `${w(NOW, text(sequence))} has just one number, so it says nothing.`, { on: 1, ids: rows[r] });
      }
      sequence.slice(1).forEach((v, k) => {
        const u = sequence[k], [a, b] = [place.get(u), place.get(v)], fresh = a + 1 === b && !joined.has(b);
        quiet();
        rows[r].forEach(id => { at[id].lane = KEPT; });
        [rows[r][k], rows[r][k + 1], ids[a], ids[b]].forEach(id => { at[id].lane = NOW; });
        if (k === sequence.length - 2) seen++;
        if (fresh) { joined.set(b, NOW); missing--; fixed++; }
        vars.read = `sequence = ${text(sequence)}`; vars.side = `i = ${k + 1}`; vars.two = `a = ${a}, b = ${b}`; vars.missing = `missing = ${missing}`;
        step([...fresh ? ['mark', 'less'] : ['skip'], 'two', 'side', 'read'], fresh ? `${w(NOW, u)} and ${w(NOW, v)} stand side by side in nums too, so nothing can come between them.` : a + 1 === b ? `${w(NOW, u)} and ${w(NOW, v)} are fixed already.` : `${w(NOW, u)} comes before ${w(NOW, v)}, but in nums there are others between them.`, { depth: k ? 2 : 1, on: 1, ids: [rows[r][k], rows[r][k + 1], ids[a], ids[b]] });
      });
      tape.close(bar);
    }
    return end(missing === 0, ['ret'], missing ? `Done. No sequence has ${w(NOW, nums[gap - 1])} right before ${w(NOW, nums[gap])}, so these two could also change places.` : 'Done. Every number is fixed to the one before it, so no other order fits.');
  }

  const names = Array.from({ length: n }, (_, i) => i + 1), links = arrows.map(([a, b]) => [a - 1, b - 1]), graph = makeGraph(tape, 0, names, links, { directed: true, wide: n }), { ids } = graph, wide = graph.room.cols, row = makeRow(tape, 1, graph, names, names.map(() => 0)), queue = makeQueue(tape, 2);
  const need = names.map(() => 0), lanes = links.map(() => null), order = [], sheets = [{ name: 'numbers', ...graph.room }, { name: 'needs', ...row.sheet }, { name: 'queue', cols: 2, start: 1 }, { name: 'nums', cols: wide, print: nums.map((_, i) => [i + (wide - n) / 2, i]) }];
  const goal = nums.map((v, i) => tape.add(v, { sheet: 3, col: i + (wide - n) / 2 })), step = (lines, say, more) => snap(lines, say, { seen, fixed: order.length, edges: graph.lines((a, b, i) => lanes[i]), ...more }), listed = (all, lane = KEPT) => all.map(v => w(lane, v)).join(all.length > 2 ? ', ' : ' and ');
  const show = () => { vars.needs = `[0, ${need.join(', ')}]`; vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; }, paint = () => { names.forEach(v => { at[ids[v - 1]].lane = at[row.ids[v - 1]].lane = order.includes(v) ? DONE : queue.items.some(({ item }) => item === v) ? KEPT : IN; }); goal.forEach((id, i) => { at[id].lane = i < order.length ? KEPT : IN; }); }, add = v => queue.push(ids[v - 1], v, { lane: KEPT });
  const end = (value, lines, say) => { paint(); lanes.forEach((lane, i) => { lanes[i] = IN; }); if (value && want) { graph.paint(KEPT); } else if (value) [nums[gap - 1], nums[gap]].forEach(v => { at[ids[v - 1]].lane = at[goal[place.get(v)]].lane = BAD; }); const run = finish(value, lines, say, { step }, sheets); sheets[2].cols = Math.max(2, queue.most); return run; };
  step(['root'], 'Is nums the only order that fits all sequences? They say which number comes before which.');
  for (const sequence of list) {
    const bar = tape.open(NOW, 1), pairs = sequence.slice(1).map((v, i) => links.findIndex(([a, b]) => a === sequence[i] - 1 && b === v - 1)), fresh = pairs.filter(k => lanes[k] === null);
    graph.paint(IN); row.paint(IN);
    lanes.forEach((lane, i) => { if (lane !== null) lanes[i] = IN; });
    fresh.forEach(k => { need[links[k][1]]++; row.set(links[k][1], need[links[k][1]]); at[row.ids[links[k][1]]].lane = NOW; });
    pairs.forEach(k => { lanes[k] = NOW; });
    sequence.forEach(v => { at[ids[v - 1]].lane = NOW; });
    vars.read = `sequence = ${text(sequence)}`;
    show();
    delete vars.queue;
    step([...fresh.length ? ['arrow'] : [], ...sequence.length > 1 ? ['side'] : [], 'read', 'needs'], sequence.length < 2 ? `${w(NOW, text(sequence))} has just one number, so it says nothing.` : `In ${w(NOW, text(sequence))}, every number comes before the next one.${fresh.length === pairs.length ? '' : fresh.length ? ' Some of that was known already.' : ' That was known already.'}`, { ids: sequence.map(v => ids[v - 1]) });
    tape.close(bar);
  }
  delete vars.read;
  lanes.forEach((lane, i) => { lanes[i] = IN; });
  let bar = tape.open(KEPT, 1), told = false;
  // what this version says in the end, and whether that is wrong
  const wrong = (() => { if (!any || want) return false; const left = [...need], line = names.filter(v => !left[v - 1]); for (let i = 0; i < line.length; i++) { if (line[i] !== nums[i]) return false; for (const v of names) if (arrows.some(([a, b]) => a === line[i] && b === v) && !--left[v - 1]) line.push(v); } return true; })();
  names.filter(v => !need[v - 1]).forEach(add);
  paint(); show();
  step(['free', 'start', 'queue'], `${listed(queue.items.map(({ item }) => item))} ${queue.size === 1 ? 'has' : 'have'} nothing before ${queue.size === 1 ? 'it' : 'them'}, so ${queue.size === 1 ? 'it joins' : 'they join'} the queue.`, { ids: [...queue.items.map(({ item }) => ids[item - 1]), ...queue.ids] });
  tape.close(bar);
  while (queue.size) {
    if (queue.size > 1 && !any) {
      const all = queue.items.map(({ item }) => item);
      bar = tape.open(NOW, 1);
      paint();
      all.forEach(v => { at[ids[v - 1]].lane = NOW; }); queue.ids.forEach(id => { at[id].lane = NOW; });
      step(['two', 'loop'], `${listed(all, NOW)} are in the queue at the same time. ${all.length === 2 ? 'Either' : 'Any'} of them could come next.`, { on: 2, ids: [...all.map(v => ids[v - 1]), ...queue.ids] });
      tape.close(bar);
      return end(false, ['two'], 'Done. There is more than one order that fits all sequences.');
    }
    const others = queue.items.slice(1).map(({ item }) => item), v = queue.shift(), spot = order.length, fits = nums[spot] === v, next = names.filter(x => arrows.some(([a, b]) => a === v && b === x)), opened = [], odd = wrong && !told && others.length > 0;
    bar = tape.open(odd ? BAD : KEPT, 1);
    told ||= odd;
    order.push(v); seen++;
    lanes.forEach((lane, i) => { if (lane === NOW) lanes[i] = DONE; });
    next.forEach(x => { need[x - 1]--; row.set(x - 1, need[x - 1]); lanes[links.findIndex(([a, b]) => a === v - 1 && b === x - 1)] = NOW; if (!need[x - 1]) opened.push(x); });
    if (fits) opened.forEach(add);
    paint();
    at[ids[v - 1]].lane = at[row.ids[v - 1]].lane = NOW; at[goal[spot]].lane = NOW;
    if (odd) { others.forEach(x => { at[ids[x - 1]].lane = BAD; }); queue.items.forEach(({ id, item }) => { if (others.includes(item)) at[id].lane = BAD; }); }
    vars.take = `num = ${v}`; vars.place = `place = ${spot + 1}`;
    show();
    if (!fits) {
      step(['other', 'take', 'loop'], `${w(NOW, v)} comes out of the queue. But at place ${spot}, nums has ${nums[spot]}.`, { ids: [ids[v - 1], goal[spot]] });
      tape.close(bar);
      return end(false, ['other'], `Right by luck: this order differs from nums, so nums is not the only one.`);
    }
    step([...opened.length ? ['add'] : [], ...next.length ? ['each'] : [], 'other', 'take', ...any ? [] : ['two'], 'loop'], odd ? `${w(NOW, v)} comes next, just like in nums. But ${others.length > 4 ? w(BAD, `${others.length} others`) : listed(others, BAD)} ${others.length === 1 ? 'is' : 'are'} in the queue too and ${w(BAD, 'could come first')}.`
      : `${w(NOW, v)} ${any ? 'leaves the queue' : 'is the only one in the queue'}, and it is at place ${spot} in nums.${opened.length ? ` ${listed(opened)} ${opened.length === 1 ? 'joins' : 'join'} the queue.` : ''}`, { ids: [ids[v - 1], goal[spot], ...next.map(x => ids[x - 1]), ...queue.ids], bad: odd });
    tape.close(bar);
  }
  return end(true, ['ret'], any ? 'Right by luck: there was never a choice.' : 'Done. There was never more than one number in the queue, so no other order fits.');
}
