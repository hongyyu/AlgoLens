/* Course Schedule II, with no drawing in this file. trace(kind, { n, links }) runs the real algorithm on n courses and pairs [a, b] that say that b has
   to be taken before a, and records every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { queue: {}, deep: {}, early: {}, turn: {} };

const queueJava = kind => `import java.util.*;

class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {§root
        // What becomes possible with every course
        List<List<Integer>> after = new ArrayList<>();§after
        for (int i = 0; i < numCourses; i++) after.add(new ArrayList<>());
        int[] needs = new int[numCourses];§needs
        for (int[] pair : prerequisites) {§pairs
            after.get(pair[1]).add(pair[0]);§arrow
            needs[pair[0]]++;§count
        }
${kind === 'early' ? '        boolean[] seen = new boolean[numCourses];§seen\n' : ''}        Queue<Integer> queue = new ArrayDeque<>();§queue
        for (int i = 0; i < numCourses; i++) {§start
            if (needs[i] == 0) queue.add(i);§free
        }
        int[] order = new int[numCourses];§order
        int taken = 0;§taken
        while (!queue.isEmpty()) {§loop
            int course = queue.remove();§take
            order[taken++] = course;§put
            for (int next : after.get(course)) {§each
${kind === 'early' ? `                // Mistake: this course can still need others that were not taken
                if (seen[next]) continue;§known
                seen[next] = true;§mark
                queue.add(next);§add` : `                // At 0, nothing is missing for it any more
                if (--needs[next] == 0) queue.add(next);§add`}
            }
        }
        return taken == numCourses ? order : new int[0];§ret
    }
}`;
const deepJava = kind => `import java.util.*;

class Solution {
    private final List<List<Integer>> after = new ArrayList<>();§after
    private int[] state, order;§state
    private int place;§place

    public int[] findOrder(int numCourses, int[][] prerequisites) {§root
        for (int i = 0; i < numCourses; i++) after.add(new ArrayList<>());
        for (int[] pair : prerequisites) after.get(pair[1]).add(pair[0]);§arrow
        // 1 for the courses on the way to the one that is looked at, and 2 for those that are done
        state = new int[numCourses];§new
        order = new int[numCourses];§order
        place = ${kind === 'turn' ? '0' : 'numCourses'};§first
        for (int i = 0; i < numCourses; i++) {§start
            if (!visit(i)) return new int[0];§empty
        }
        return order;§ret
    }

    // Says false if the arrows lead round in a circle
    private boolean visit(int course) {§visit
        if (state[course] == 1) return false;§back
        if (state[course] == 2) return true;§known
        state[course] = 1;§on
        for (int next : after.get(course)) {§each
            if (!visit(next)) return false;§next
        }
        state[course] = 2;§off
${kind === 'turn' ? `        // Mistake: this course comes after all that need it, so the order is the wrong way round
        order[place++] = course;§put` : `        // All that need this course are in the order already, so it goes in front of them
        order[--place] = course;§put`}
        return true;§fine
    }
}`;
const listing = kind => javaLines(kind === 'queue' || kind === 'early' ? queueJava(kind) : deepJava(kind));

// whether this order has every course once, and each after all that it needs
const fitsOrder = (order, n, links) => new Set(order).size === n && order.length === n && links.every(([a, b]) => order.indexOf(b) < order.indexOf(a));
// the order that each version finds, or none if it notices a circle
function orderOf(kind, n, arrows) {
  const after = besideOf(n, arrows, true), needs = after.map((_, i) => arrows.filter(([, b]) => b === i).length), order = [];
  if (kind === 'queue' || kind === 'early') {
    const seen = new Set, queue = needs.flatMap((v, i) => v ? [] : [i]);
    for (const i of queue) { order.push(i); for (const next of after[i]) if (kind === 'early' ? !seen.has(next) && seen.add(next) : !--needs[next]) queue.push(next); if (queue.length > 99) break; }
    return order.length === n ? order : [];
  }
  const state = Array(n).fill(0), visit = i => { if (state[i]) return state[i] === 2; state[i] = 1; if (!after[i].every(visit)) return false; state[i] = 2; if (kind === 'turn') order.push(i); else order.unshift(i); return true; };
  return state.every((_, i) => visit(i)) ? order : [];
}

function trace(kind, { n, links }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), early = kind === 'early', turn = kind === 'turn', byQueue = kind === 'queue' || early;
  const names = Array.from({ length: n }, (_, i) => i), arrows = links.map(([a, b]) => [b, a]), possible = orderOf('queue', n, arrows).length === n, answer = orderOf(kind, n, arrows), right = possible ? fitsOrder(answer, n, links) : !answer.length;
  const graph = makeGraph(tape, 0, names, arrows, { directed: true, wide: n }), { ids } = graph, after = besideOf(n, arrows, true), before = i => links.filter(([a]) => a === i).map(([, b]) => b), values = names.map(i => before(i).length), wide = graph.room.cols;
  const row = kind === 'queue' ? makeRow(tape, 1, graph, names, values) : null, LINE = row ? 2 : 1, ORDER = byQueue ? LINE + 1 : 1, queue = byQueue ? makeQueue(tape, LINE) : null, trail = arrows.map(() => IN), order = Array(n);
  const board = { sheets: [{ name: 'courses', ...graph.room }, ...row ? [{ name: 'needs', ...row.sheet }] : [], ...queue ? [{ name: 'queue', cols: 2, start: 1 }] : [], { name: 'order', cols: wide, start: 1, print: names.map(i => [i + (wide - n) / 2, i]) }] }, met = new Set;
  let filled = 0;
  const step = (lines, say, more) => snap(lines, say, { seen: met.size, filled, edges: graph.lines((a, b, i) => trail[i]), ...more }), arrowAt = (a, b) => arrows.findIndex(([x, y]) => x === a && y === b), listed = (all, lane = KEPT) => all.map(i => w(lane, i)).join(all.length > 2 ? ', ' : ' and ');
  const put = (i, place, lane) => { const id = tape.copy(ids[i]); Object.assign(at[id], { sheet: ORDER, row: 0, col: place + (wide - n) / 2, lane, gone: false }); order[place] = { i, id }; filled++; vars.order = `[${Array.from({ length: n }, (_, k) => order[k]?.i ?? '_').join(', ')}]`; return id; };
  function finish(lines, say, circle = []) {
    for (const key of Object.keys(vars)) delete vars[key];
    vars[lines[0]] = `[${answer.join(', ')}]`;
    const odd = answer.find((i, k) => before(i).some(b => answer.indexOf(b) > k)), later = odd === undefined ? null : before(odd).find(b => answer.indexOf(b) > answer.indexOf(odd));
    graph.paint(DONE); trail.fill(possible ? IN : DONE);
    circle.forEach((i, k) => { at[ids[i]].lane = NOW; trail[arrowAt(i, circle[(k + 1) % circle.length])] = NOW; });
    order.forEach(({ i, id }) => { at[id].lane = !answer.length ? DONE : right || i !== odd && i !== later ? KEPT : BAD; });
    if (odd !== undefined) { at[ids[odd]].lane = at[ids[later]].lane = BAD; trail[arrowAt(later, odd)] = BAD; } else if (possible) graph.paint(KEPT);
    step(lines, right ? say : possible ? `Wrong answer: ${w(BAD, odd)} comes before ${w(BAD, later)}, but it needs ${later} first.` : `Wrong answer: ${w(BAD, odd)} comes before ${w(BAD, later)}, but it needs ${later} first. No order is possible here.`, { bad: !right, on: ORDER });
    tape.close(whole);
    if (queue) board.sheets[LINE].cols = Math.max(2, queue.most);
    return { kind, n, links, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right, possible };
  }

  step(['root'], 'An arrow goes from a course to one that needs it. In which order can all of them be taken?');

  if (!byQueue) {
    const state = names.map(() => 0), path = [], show = () => { vars.state = `state = [${state.join(', ')}]`; vars.place = `place = ${turn ? filled : n - filled}`; }, paint = now => { names.forEach(i => { at[ids[i]].lane = i === now ? NOW : path.includes(i) ? KEPT : state[i] ? DONE : IN; }); trail.forEach((_, k) => { const [a, b] = arrows[k], p = path.indexOf(a); trail[k] = p >= 0 && path[p + 1] === b ? KEPT : IN; }); order.forEach(({ id }) => { at[id].lane = KEPT; }); };
    let bar = null, circle = [], k = 0, told = false;
    const visit = (course, from) => {
      if (state[course]) {
        paint(from);
        trail[arrowAt(from, course)] = NOW;
        vars.visit = `course = ${course}`;
        if (state[course] === 1) {
          at[ids[course]].lane = NOW;
          circle = path.slice(path.indexOf(course));
          step(['back', 'visit', 'next', 'each'], `An arrow leads from ${w(NOW, from)} back to ${w(NOW, course)}, which is on the way here. That is a circle.`, { depth: 2, ids: [ids[course], ids[from]] });
          return false;
        }
        step(['known', 'visit', 'next', 'each'], `${course} needs ${w(NOW, from)} too, but it is in the order already.`, { depth: 2, ids: [ids[course], ids[from]] });
        return true;
      }
      if (from === null) { if (bar) tape.close(bar); bar = tape.open(KEPT, 1); k = 0; }
      state[course] = 1;
      path.push(course);
      met.add(course);
      paint(course);
      vars.visit = `course = ${course}`;
      show();
      step(['on', 'visit', ...from === null ? ['empty', 'start'] : ['next', 'each']], from === null ? `The search starts at ${w(NOW, course)} and follows its arrows.` : `An arrow leads from ${w(KEPT, from)} to ${w(NOW, course)}, so the search goes on there.`, { depth: k++ ? 2 : 1, ids: [ids[course], ...from === null ? [] : [ids[from]]] });
      for (const next of after[course]) if (!visit(next, course)) return false;
      path.pop();
      state[course] = 2;
      paint(null);
      const odd = turn && !right && !told && before(course).length > 0, lane = odd ? BAD : NOW, spot = turn ? filled : n - 1 - filled, id = put(course, spot, lane);
      at[ids[course]].lane = lane;
      if (odd) { told = true; bar.lane = BAD; before(course).forEach(b => { trail[arrowAt(b, course)] = BAD; }); }
      vars.visit = `course = ${course}`;
      show();
      step(['put', 'off', 'visit'], odd ? `${w(BAD, course)} goes to place ${spot}. But it needs ${before(course).join(before(course).length > 2 ? ', ' : ' and ')}, and ${before(course).length === 1 ? 'that comes' : 'those come'} ${w(BAD, 'only after it')}.` : after[course].length ? `All that need ${w(NOW, course)} are in the order already, so it goes to place ${spot}${turn ? '' : ', in front of them'}.` : `No course needs ${w(NOW, course)}, so it goes to ${turn ? 'the first free' : 'the last free'} place, ${spot}.`, { depth: 2, on: ORDER, ids: [ids[course], id], bad: odd });
      return true;
    };
    for (let i = 0; i < n; i++) if (!state[i]) { vars.start = `i = ${i}`; if (!visit(i, null)) { tape.close(bar); return finish(['empty'], `${turn ? 'Right by luck: these' : 'Done. These'} arrows lead round in a circle, so no order is possible.`, circle); } }
    tape.close(bar);
    return finish(['ret'], turn ? 'Right by luck: no course needs another one, so any order will do.' : 'Done. In this order, every course comes after all that it needs.');
  }

  const needs = [...values], known = new Set, free = names.filter(i => !needs[i]), done = new Set, show = () => { if (row) vars.needs = `[${needs.join(', ')}]`; else vars.seen = `[${[...known].sort((a, b) => a - b).join(', ')}]`; vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; vars.taken = `taken = ${filled}`; };
  const add = i => { at[ids[i]].lane = KEPT; if (row) at[row.ids[i]].lane = KEPT; return queue.push(ids[i], i, { lane: KEPT }); };
  let bar = tape.open(KEPT, 1), told = false;
  free.forEach(add);
  show();
  step(['free', 'start', 'queue', 'needs'], free.length ? `${listed(free)} ${free.length === 1 ? 'needs' : 'need'} nothing, so ${free.length === 1 ? 'it joins' : 'they join'} the queue.` : 'Every course needs another one, so none of them joins the queue.', { ids: free.length ? [...free.map(i => ids[i]), ...queue.ids] : null });
  tape.close(bar);
  while (queue.size) {
    const course = queue.shift(), next = after[course], missing = before(course).filter(b => !done.has(b)), odd = early && !right && !told && missing.length > 0, lane = odd ? BAD : NOW, opened = next.filter(i => early ? !known.has(i) : needs[i] === 1);
    bar = tape.open(odd ? BAD : KEPT, 1);
    told ||= odd;
    trail.forEach((old, i) => { if (old !== IN) trail[i] = DONE; });
    names.forEach(i => { at[ids[i]].lane = done.has(i) ? DONE : queue.items.some(({ item }) => item === i) ? KEPT : IN; if (row) at[row.ids[i]].lane = at[ids[i]].lane; });
    order.forEach(({ id }) => { at[id].lane = KEPT; });
    done.add(course); met.add(course);
    at[ids[course]].lane = lane;
    if (row) { at[row.ids[course]].lane = NOW; next.forEach(i => { needs[i]--; row.set(i, needs[i]); }); }
    next.forEach(i => { trail[arrowAt(course, i)] = NOW; });
    const place = filled, spot = place < n ? put(course, place, lane) : null;
    opened.forEach(i => known.add(i));
    const joined = opened.map(add), rest = next.filter(i => !opened.includes(i));
    if (odd) missing.forEach(b => { trail[arrowAt(b, course)] = BAD; at[ids[b]].lane = BAD; });
    vars.take = `course = ${course}`;
    show();
    const lead = `${w(NOW, course)} goes to place ${place}.`, tail = !next.length ? 'No course was waiting for it.' : early ? opened.length ? `${listed(opened)} ${opened.length === 1 ? 'joins' : 'join'} the queue.` : 'All that need it were seen already.' : [...opened.length ? [`${listed(opened)} ${opened.length === 1 ? 'needs' : 'need'} nothing more and ${opened.length === 1 ? 'joins' : 'join'} the queue.`] : [], ...rest.length ? [`${rest.join(rest.length > 2 ? ', ' : ' and ')} still ${rest.length === 1 ? 'needs' : 'need'} ${rest.length === 1 ? needs[rest[0]] : 'more'}.`] : []].join(' ');
    step(['put', ...opened.length ? ['add'] : [], ...next.length ? ['each'] : [], 'take', 'loop'], odd ? `${w(BAD, course)} goes to place ${place}. But it also needs ${listed(missing, BAD)}, which ${missing.length === 1 ? 'was' : 'were'} ${w(BAD, 'not taken yet')}.` : `${lead} ${tail}`, { on: ORDER, ids: [ids[course], ...spot === null ? [] : [spot], ...next.map(i => ids[i]), ...joined], bad: odd });
    at[ids[course]].lane = DONE;
    tape.close(bar);
  }
  if (answer.length) return finish(['ret'], early ? 'Right by luck: no course had to wait for a second one that came later.' : 'Done. In this order, every course comes after all that it needs.');
  const left = names.filter(i => !done.has(i)), back = [left[0]];
  for (;;) { const before = arrows.find(([a, b]) => b === back[0] && left.includes(a))[0], again = back.indexOf(before); if (again >= 0) return finish(['ret'], `${early ? 'Right by luck: these' : 'Done. These'} arrows lead round in a circle, so no order is possible.`, back.slice(0, again + 1)); back.unshift(before); }
}
