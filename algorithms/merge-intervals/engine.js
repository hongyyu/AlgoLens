/* The algorithm itself, with no drawing in this file.
   trace(kind, list) runs the real algorithm on real rows and records a snapshot after every step: where each interval is, how far
   it reaches, the code line, and the words. listing(kind) is the Java shown beside it. */
const LAST = LESS, CUR = GREATER, LOST = EQUAL;                 // last is blue, cur is amber, and what a mistake loses is pink
const KINDS = { sweep: {}, nosort: { sort: false }, nomax: { max: false }, atleast: { touch: false } };

/* ---- the Java shown beside the scene; §name marks a line the steps can point at ---- */
const mergeJava = ({ sort = true, max = true, touch = true }) => `import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {§root
${sort ? `        // 1. Sort by start
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));§sort` : `        // 1. Mistake: the intervals are never sorted`}

        // 2. The first interval opens the first block
        List<int[]> merged = new ArrayList<>();§list
        int[] last = intervals[0];§first
        merged.add(last);§add

        // 3. Compare each interval with that block
        for (int[] cur : intervals) {§loop
${touch ? '' : `            // Mistake: >= splits intervals that only touch
`}            if (cur[0] ${touch ? '>' : '>='} last[1]) {§gap
                // Gap: cur opens a new block
                last = cur;§open
                merged.add(last);§openAdd
            } else {
                // ${max ? 'Overlap: the block reaches the larger end' : 'Mistake: cur may end before the block does'}
                last[1] = ${max ? 'Math.max(last[1], cur[1])' : 'cur[1]'};§grow
            }
        }

        return merged.toArray(new int[0][]);§ret
    }
}`;
const listing = kind => mergeJava(KINDS[kind]).split('\n').map(l => { const [text, key] = l.split('§'); return { text, key }; });

/* ---- what each version costs ---- */
const SAME_ROOM = { worst: 'n', why: 'The same as the solution: the intervals in merged, and room for the sort.' };
const COSTS = {
  sweep: {
    time: { worst: 'n log n', why: 'Sorting the n intervals takes O(n log n). The loop after it looks at each one once, which is only O(n), so the sort decides.' },
    space: { worst: 'n', why: 'merged can hold all n intervals in the end. And while Java sorts objects, it needs room for up to half of them.' }
  },
  nosort: {
    time: { worst: 'n', why: 'Without the sort only the loop is left, and it looks at each of the n intervals once. That is faster, but one look is only enough if they are in order.' },
    space: { worst: 'n', why: 'merged can hold all n intervals in the end.' }
  },
  nomax: { time: { worst: 'n log n', why: 'The same as the solution. Math.max is one small step for each interval, so leaving it out makes no difference.' }, space: SAME_ROOM },
  atleast: { time: { worst: 'n log n', why: 'The same as the solution. Only one sign in the loop is different.' }, space: SAME_ROOM },
  note: 'If the intervals came sorted by start, the loop would be enough, and that is O(n) time.'
};

function trace(kind, list, record = true) {
  const { sort = true, max = true, touch = true } = KINDS[kind], n = list.length;
  const rows = list.map(([s, e], id) => ({ id, s, e })), order = [...rows], merged = [];       // each row is one int[2]: merged holds the same ones
  const at = rows.map((_, i) => [0, i, IN, IN]);                // 0 in intervals, 1 in merged, 2 used up; its row; its colour; the colour of its place
  const steps = [], calls = [], vars = {};
  let last = null, read = 0, count = 0;

  const w = (k, word) => `<b class="${LANE[k]}">${word}</b>`;
  const s = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`;
  const name = r => `[${r.s},${r.e}]`;
  const END = w(LAST, 'last[1]');
  const paint = (r, lane) => { at[r.id][2] = at[r.id][3] = lane; };
  const span = (lane, depth) => { const c = { start: count, end: 0, depth, lane }; calls.push(c); return c; };

  // what the blocks should cover by now and do not, and the points where a mistake cut one block in two
  function holes() {
    const seen = rows.filter(r => at[r.id][0] || at[r.id][2] === LOST).map(r => list[r.id]), have = merged.map(r => [r.s, r.e]), out = [];
    const ends = [...new Set([...seen, ...have].flat())].sort((a, b) => a - b), inside = (set, a, b) => set.some(([s, e]) => s <= a && b <= e);
    for (let i = 1; i < ends.length; i++) {
      const a = ends[i - 1], b = ends[i], before = out[out.length - 1];
      if (!inside(seen, a, b) || inside(have, a, b)) continue;
      if (before && before[1] === a) before[1] = b; else out.push([a, b]);
    }
    for (const [a, b] of seen) if (a === b && !inside(have, a, a) && !inside(out, a, a)) out.push([a, a]);
    merged.forEach((r, i) => { const q = merged[i + 1]; if (q && q !== r && q.s === r.e) out.push([r.e, r.e]); });
    return out;
  }
  const snap = (lines, say, o = {}) => {
    if (record) steps.push({
      lines, say, read, bad: false, depth: 1, on: 0, ids: null, tags: [], ...o, vars: { ...vars }, at: at.map((a, id) => [...a, rows[id].e]),
      line: last && !o.end ? last.e : null, merged: last ? merged.map(r => [r.s, r.e]) : null, holes: holes()
    });
    count++;
  };
  const tag = (name, id, side, lane, end = 0) => ({ name, id, side, lane, end, tier: 0 });
  const lastTags = () => [tag('last[1]', 'fence', 'up', LAST), tag('last', last.id, 'down', LAST)];

  const all = span(IN, 0);
  snap(['root'], `merge gets ${s(n, 'interval')}. ${n === 1 ? 'The' : 'Each'} bar runs from its start to its end.${sort ? '' : ' This version never sorts them.'}`);
  if (sort) {
    const phase = span(IN, 1), moves = order.some((r, i) => i && r.s < order[i - 1].s);
    order.sort((a, b) => a.s - b.s);
    order.forEach((r, i) => { at[r.id][1] = i; });
    snap(['sort'], moves ? 'Sort by start. Each bar now begins at or after the one above it.' : n === 1 ? 'Sort by start. There is only one, so nothing moves.' : 'Sort by start. They were in order already, so nothing moves.');
    phase.end = count;
  }

  let block = span(LAST, 1);
  const open = r => { if (last) at[last.id][2] = DONE; last = r; merged.push(r); at[r.id][0] = 1; paint(r, LAST); vars.first = `last: ${name(last)}`; vars.list = s(merged.length, 'block'); };
  const opens = count;
  open(order[0]);
  snap(['add', 'list', 'first'], `${w(LAST, name(last))} opens the first block. ${END} is where it ends: ${last.e}.`, { on: 1, ids: [last.id], tags: lastTags() });

  order.forEach((cur, i) => {
    const pass = span(CUR, 2), was = last.e, op = touch ? '>' : '>=', gap = touch ? cur.s > was : cur.s >= was;
    const far = cur.e < last.s, early = cur.s < last.s, meets = cur.s === was;
    vars.loop = `cur: ${name(cur)}`; vars.gap = `${cur.s} ${op} ${was} is ${gap}`;
    read = i + 1;
    if (!i) {                                                   // the loop begins with the interval that is already in merged
      if (gap) { merged.push(cur); vars.list = s(merged.length, 'block'); }
      snap(gap ? ['openAdd', 'loop', 'gap', 'open'] : ['grow', 'loop', 'gap'], gap ? `${cur.s} ${op} ${was} is true, so this version adds ${w(LOST, name(cur))} a second time.` : `The loop starts with ${w(CUR, name(cur))} itself, so nothing changes.`,
        { on: 1, ids: [cur.id], bad: gap, tags: [tag('cur', cur.id, 'up', CUR), ...lastTags()] });
      pass.end = count;
      return;
    }
    paint(cur, CUR);
    snap(['gap', 'loop'],
      gap && meets ? `${cur.s} ${op} ${was} is true, so this version splits two intervals that ${w(LOST, 'touch')}.`
        : gap ? `${w(CUR, name(cur))} starts at ${cur.s}, after ${END} at ${was}, so there is a gap.`
        : far ? `${cur.s} ${op} ${was} is false, so this version calls it an overlap. They ${w(LOST, 'never touch')}.`
        : early ? `${w(CUR, name(cur))} overlaps the block, but it ${w(LOST, 'starts earlier')}.`
        : meets ? `${w(CUR, name(cur))} starts at ${cur.s}, right at ${END}. Touching counts as overlapping.`
        : `${w(CUR, name(cur))} starts at ${cur.s}, before ${END} at ${was}, so it overlaps.`,
      { ids: [cur.id, last.id], bad: gap && meets || !gap && early, tags: [tag('cur[0]', cur.id, 'up', CUR, -1), ...lastTags()] });

    if (gap) {
      block.end = pass.start;
      block = span(LAST, 1);
      block.start = pass.start;
      open(cur);
      snap(['openAdd', 'open'], `${w(LAST, name(cur))} opens a new block, so ${END} moves to ${cur.e}.`, { on: 1, depth: 2, ids: [cur.id], bad: meets, tags: lastTags() });
    } else {
      last.e = max ? Math.max(was, cur.e) : cur.e;
      vars.first = `last: ${name(last)}`;
      if (far) paint(cur, LOST); else { at[cur.id][0] = 2; at[cur.id][3] = LAST; }      // it stays amber until the block has taken it in
      snap(['grow'],
        far ? `${w(LOST, name(cur))} is lost. The block still runs from ${last.s} to ${last.e}.`
          : last.e < was ? `This version copies ${cur.e}, so the block ${w(LOST, 'shrinks')} from ${was} to ${last.e}.`
          : early ? `The end is ${last.e} now, but the block still ${w(LOST, 'starts')} at ${last.s}, not ${cur.s}.`
          : !max ? `This version copies the end, ${last.e}, so the block ${last.e === was ? 'stays as it is' : 'grows'}.`
          : last.e === was ? `max(${was}, ${cur.e}) is ${was}, so the block covers ${name(cur)} already.`
          : `max(${was}, ${cur.e}) is ${last.e}, so the block grows to ${last.e}.`,
        { on: 1, depth: 2, ids: far ? [cur.id, last.id] : [last.id], bad: early || last.e < was, tags: far ? [tag('lost', cur.id, 'up', LOST), ...lastTags()] : lastTags() });
    }
    pass.end = count;
  });
  block.end = count;

  merged.forEach(r => { at[r.id][2] = DONE; });
  delete vars.loop; delete vars.gap;
  const answer = merged.map(r => [r.s, r.e]), want = kind === 'sweep' ? answer : trace('sweep', list, false).answer, right = answer.join() === want.join(), lost = holes();
  vars.ret = answer.length < 6 ? `[${merged.map(name).join(',')}]` : s(answer.length, 'block');
  snap(['ret'], right ? kind === 'sweep' ? `Done: ${s(n, 'interval')} became ${s(answer.length, 'block')}.` : `Right by luck: ${steps.some(step => step.bad) ? 'the other intervals cover what the mistake lost' : 'this input never sets off the mistake'}.`
    : `Wrong answer${answer.length === want.length ? '' : `: ${s(answer.length, 'block')} instead of ${want.length}`}. ${lost.some(([a, b]) => a < b) ? `The ${w(LOST, 'pink')} parts are missing.` : lost.length ? `${w(LOST, 'Pink')} marks what went wrong.` : 'One block is in the list twice.'}`,
    { on: 1, end: true, bad: !right });
  all.end = count;
  return { kind, list, steps, calls, opens, answer, right };
}
