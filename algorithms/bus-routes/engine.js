/* Bus Routes, with no drawing in this file. trace(kind, { list, source, target }) runs the real algorithm on the routes of some buses, and records every
   step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { stops: {}, buses: {}, once: {}, count: {} };

const stopsJava = kind => `import java.util.*;

class Solution {
    public int numBusesToDestination(int[][] routes, int source, int target) {§root
        if (source == target) return 0;§same
        // Which buses come to every stop
        Map<Integer, List<Integer>> at = new HashMap<>();§at
        for (int bus = 0; bus < routes.length; bus++) {
            for (int stop : routes[bus]) at.computeIfAbsent(stop, key -> new ArrayList<>()).add(bus);§put
        }
${kind === 'stops' ? `        boolean[] taken = new boolean[routes.length];§taken
` : ''}        Set<Integer> seen = new HashSet<>();§seen
        Queue<Integer> queue = new ArrayDeque<>();§queue
        seen.add(source);§one
        queue.add(source);§first
        for (int buses = 1; !queue.isEmpty(); buses++) {§loop
            for (int size = queue.size(); size > 0; size--) {§for
                int stop = queue.remove();§take
                for (int bus : at.getOrDefault(stop, List.of())) {§each
${kind === 'once' ? `                    boolean on = false;§on
                    for (int next : routes[bus]) {§ride
                        if (next == stop) on = true;§board
                        // Mistake: the bus drives in a circle, so it also comes to the stops before this one
                        if (!on) continue;§before
` : kind === 'count' ? `                    int[] route = routes[bus];§route
                    for (int i = 0; i < route.length; i++) {§ride
                        if (route[i] != stop) continue;§board
                        // Mistake: riding on to the next stop does not take another bus
                        int next = route[(i + 1) % route.length];§next
` : `                    // This bus goes to all of its stops, so nobody has to take it twice
                    if (taken[bus]) continue;§skip
                    taken[bus] = true;§board
                    for (int next : routes[bus]) {§ride
`}                        if (next == target) return buses;§ret
                        if (seen.add(next)) queue.add(next);§add
                    }
                }
            }
        }
        return -1;§none
    }
}`;
const busesJava = `import java.util.*;

class Solution {
    public int numBusesToDestination(int[][] routes, int source, int target) {§root
        if (source == target) return 0;§same
        List<Set<Integer>> stops = new ArrayList<>();§stops
        for (int[] route : routes) {§put
            Set<Integer> set = new HashSet<>();
            for (int stop : route) set.add(stop);
            stops.add(set);
        }
        boolean[] seen = new boolean[routes.length];§seen
        Queue<Integer> queue = new ArrayDeque<>();§queue
        for (int bus = 0; bus < routes.length; bus++) {§begin
            if (!stops.get(bus).contains(source)) continue;§miss
            seen[bus] = true;§one
            queue.add(bus);§first
        }
        for (int buses = 1; !queue.isEmpty(); buses++) {§loop
            for (int size = queue.size(); size > 0; size--) {§for
                int bus = queue.remove();§take
                if (stops.get(bus).contains(target)) return buses;§ret
                for (int next = 0; next < routes.length; next++) {§each
                    // Where two buses share a stop, one can change from one to the other
                    if (seen[next] || Collections.disjoint(stops.get(bus), stops.get(next))) continue;§skip
                    seen[next] = true;§mark
                    queue.add(next);§add
                }
            }
        }
        return -1;§none
    }
}`;
const listing = kind => javaLines(kind === 'buses' ? busesJava : stopsJava(kind));

// where a bus goes from one of its stops, as each version sees it
const rides = { stops: route => route, once: (route, stop) => route.slice(route.indexOf(stop)), count: (route, stop) => [route[(route.indexOf(stop) + 1) % route.length]] };
// how many buses it takes to every stop, and how one comes there: { buses, from, bus }
function reach(list, source, ride) {
  const seen = new Map([[source, { buses: 0, from: null, bus: -1 }]]);
  for (const [stop, { buses }] of seen) list.forEach((route, bus) => { if (route.includes(stop)) for (const next of ride(route, stop)) if (!seen.has(next)) seen.set(next, { buses: buses + 1, from: stop, bus }); });
  return seen;
}

function trace(kind, { list, source, target }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NOW = GREATER, KEPT = LESS, BAD = EQUAL, whole = tape.open(IN, 0), byBus = kind === 'buses', LEFT = 1.4;
  const real = reach(list, source, rides.stops), mine = byBus ? real : reach(list, source, rides[kind]), want = real.get(target)?.buses ?? -1, answer = mine.get(target)?.buses ?? -1, right = answer === want;
  const ids = list.map((route, row) => route.map((stop, i) => tape.add(stop, { sheet: 0, row, col: LEFT + i }))), long = Math.max(...list.map(route => route.length)), queue = makeQueue(tape, 1), cellsOf = stop => list.flatMap((route, bus) => route.includes(stop) ? [[bus, ids[bus][route.indexOf(stop)]]] : []), idsOf = stop => cellsOf(stop).map(([, id]) => id);
  // a stop that no bus comes to has a block of its own, so that it can join the queue
  const alone = idsOf(source).length ? null : tape.add(source, { sheet: 1, gone: true });
  const board = { sheets: [{ name: 'routes', cols: LEFT + long, rows: list.length, pitch: 1.12, print: list.map((_, bus) => [.2, `bus ${bus}`, bus, 1.3]) }, { name: 'queue', cols: 2, start: 1 }] };
  const known = new Set([source]), done = new Set, taken = new Set;
  let buses = 0, told = false;
  const paint = () => ids.forEach((row, bus) => row.forEach((id, i) => { const stop = list[bus][i]; at[id].lane = done.has(stop) ? DONE : known.has(stop) ? KEPT : IN; })), chain = (stop, lane) => { const all = idsOf(stop); return all.slice(1).map((id, i) => [all[i], id, lane]); }, tray = (bus, lane) => [lane, LEFT - .55, LEFT + list[bus].length - .45, bus];
  const seen = () => byBus ? taken.size : known.size, step = (lines, say, more) => snap(lines, say, { seen: seen(), buses, ...more }), listed = stops => stops.map(stop => w(KEPT, stop)).join(' '), some = n => count(n, 'bus', 'buses');
  function finish(lines, way = []) {
    for (const key of Object.keys(vars)) delete vars[key];
    const lane = right ? KEPT : BAD;
    ids.forEach(row => row.forEach(id => { at[id].lane = IN; }));
    way.forEach(({ bus, on, off }) => [on, off].forEach(stop => { at[ids[bus][list[bus].indexOf(stop)]].lane = lane; }));
    const lines2 = way.slice(1).flatMap(({ bus, on }, i) => way[i].bus === bus ? [] : [[ids[way[i].bus][list[way[i].bus].indexOf(on)], ids[bus][list[bus].indexOf(on)], lane]]);
    vars[lines[0]] = `${answer}`;
    buses = Math.max(0, answer);
    step(lines, right ? answer < 0 ? `${kind === 'once' || kind === 'count' ? 'Right by luck: no' : 'Done. No'} bus leads from ${source} to ${target}, so the answer is -1.` : answer === 0 ? `${kind === 'once' || kind === 'count' ? 'Right by luck: nobody' : 'Done. Nobody'} needs a bus to stay at ${target}, so the answer is 0.`
      : `${kind === 'once' ? 'Right by luck: no bus had to go round. ' : kind === 'count' ? 'Right by luck: nobody had to ride on past a stop. ' : 'Done. '}${w(KEPT, some(answer))} ${answer === 1 ? 'is' : 'are'} enough to get from ${source} to ${target}.`
      : `Wrong answer: ${answer < 0 ? `this version finds ${w(BAD, 'no way')}` : w(BAD, some(answer))}. But ${want} ${want === 1 ? 'is' : 'are'} enough to get from ${source} to ${target}.`, { bad: !right, edges: lines2, trays: way.length ? { 0: [...new Set(way.map(({ bus }) => bus))].map(bus => tray(bus, lane)) } : {}, ids: way.length ? way.flatMap(({ bus }) => ids[bus]) : null });
    tape.close(whole);
    board.sheets[1].cols = Math.max(2, queue.most);
    return { kind, list, source, target, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer, right };
  }
  // the rides that lead to a stop, one after the other
  const wayTo = stop => { const { from, bus } = mine.get(stop); return from === null ? [] : [...wayTo(from), { bus, on: from, off: stop }]; };

  step(['root'], `Every row is a bus that drives in a circle. How many buses does it take from ${source} to ${target}?`);
  if (source === target) return finish(['same']);

  if (byBus) {
    const from = new Map, stop = a => list[a.bus].find(v => list[a.next].includes(v)), show = () => { vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; }, row = (bus, lane) => ids[bus].forEach(id => { at[id].lane = lane; }), add = bus => { taken.add(bus); row(bus, KEPT); return queue.push(ids[bus][0], bus, { lane: KEPT, mark: `${bus}` }); };
    const first = list.flatMap((route, bus) => route.includes(source) ? [bus] : []), names = all => all.map(bus => w(KEPT, `bus ${bus}`)).join(all.length > 2 ? ', ' : ' and ');
    let bar = tape.open(KEPT, 1);
    first.forEach(bus => { from.set(bus, null); add(bus); });
    show();
    step(['first', 'one', 'begin', 'queue'], first.length ? `Stop ${source} has ${names(first)}, so ${first.length === 1 ? 'it joins' : 'they join'} the queue.` : `No bus comes to stop ${source}, so nothing joins the queue.`, { on: 1, ids: first.length ? [...first.flatMap(bus => ids[bus]), ...queue.ids] : null });
    tape.close(bar);
    for (buses = 1; queue.size; buses++) {
      bar = tape.open(KEPT, 1);
      for (let i = 0, size = queue.size; i < size; i++) {
        const bus = queue.shift(), hit = list[bus].includes(target);
        list.forEach((_, other) => row(other, done.has(other) ? DONE : taken.has(other) ? KEPT : IN));
        row(bus, NOW);
        done.add(bus);
        vars.loop = `buses = ${buses}`; vars.take = `bus = ${bus}`;
        if (hit) {
          show();
          step(['ret', 'take', 'for', 'loop'], `${w(NOW, `Bus ${bus}`)} comes to stop ${target}, the target. It is bus number ${buses} on the way.`, { depth: i ? 2 : 1, ids: ids[bus] });
          tape.close(bar);
          const order = [bus]; while (from.get(order[0]) !== null) order.unshift(from.get(order[0]));
          return finish(['ret'], order.map((bus, k) => ({ bus, on: k ? stop({ bus: order[k - 1], next: bus }) : source, off: k < order.length - 1 ? stop({ bus, next: order[k + 1] }) : target })));
        }
        const next = list.flatMap((route, other) => !taken.has(other) && route.some(v => list[bus].includes(v)) ? [other] : []), joined = next.map(other => { from.set(other, bus); return add(other); });
        const shared = next.map(other => { const v = stop({ bus, next: other }); return [ids[bus][list[bus].indexOf(v)], ids[other][list[other].indexOf(v)], KEPT]; });
        show();
        step([...next.length ? ['add', 'mark'] : ['skip'], 'each', 'take', 'for', 'loop'], `${w(NOW, `Bus ${bus}`)} does not come to ${target}. ${next.length ? `One can change to ${names(next)}, which ${next.length === 1 ? 'joins' : 'join'} the queue.` : 'One cannot change to any new bus.'}`, { depth: i ? 2 : 1, edges: shared, ids: [...ids[bus], ...next.flatMap(other => ids[other]), ...joined] });
        row(bus, DONE);
      }
      tape.close(bar);
    }
    return finish(['none']);
  }

  const show = () => { vars.queue = `[${queue.items.map(({ item }) => item).join(', ')}]`; }, add = stop => { known.add(stop); return queue.push(alone !== null && stop === source ? alone : idsOf(stop)[0], stop, { lane: KEPT }); };
  let bar = tape.open(KEPT, 1);
  add(source);
  paint();
  show();
  step(['first', 'one', 'queue', 'at'], `Stop ${w(KEPT, source)} joins the queue.${idsOf(source).length ? '' : ' But no bus comes there.'}`, { edges: chain(source, KEPT), ids: [...idsOf(source), ...queue.ids] });
  tape.close(bar);
  for (buses = 1; queue.size; buses++) {
    bar = tape.open(KEPT, 1);
    let k = 0;
    for (let size = queue.size; size > 0; size--) {
      const stop = queue.shift(), here = list.flatMap((route, bus) => route.includes(stop) ? [bus] : []), open = here.filter(bus => kind !== 'stops' || !taken.has(bus));
      done.add(stop);
      vars.loop = `buses = ${buses}`; vars.take = `stop = ${stop}`;
      if (!open.length) {
        paint();
        idsOf(stop).forEach(id => { at[id].lane = NOW; });
        show();
        step(['skip', 'each', 'take', 'for', 'loop'].filter(key => key !== 'skip' || kind === 'stops'), here.length ? `Stop ${w(NOW, stop)} leaves the queue. Every bus that comes there was taken already.` : `Stop ${w(NOW, stop)} leaves the queue, and no bus comes there.`, { depth: k++ ? 2 : 1, edges: chain(stop, NOW), ids: idsOf(stop) });
        continue;
      }
      for (const bus of open) {
        const over = rides[kind](list[bus], stop), hit = over.includes(target), fresh = [];
        taken.add(bus);
        for (const next of over) { if (next === target) break; if (!known.has(next)) { fresh.push(next); known.add(next); } }
        const joined = fresh.map(add), lost = kind === 'once' && !right && !told && !hit ? list[bus].slice(0, list[bus].indexOf(stop)).filter(v => !known.has(v)) : [];
        const late = kind === 'count' && !right && !told && (hit ? real.get(target).buses < buses : fresh.length && real.get(fresh[0]).buses < buses) ? hit ? target : fresh[0] : null, odd = lost.length > 0 || late !== null;
        paint();
        idsOf(stop).forEach(id => { at[id].lane = NOW; });
        if (hit) at[ids[bus][list[bus].indexOf(target)]].lane = KEPT;
        if (odd) { told = true; bar.lane = BAD; (lost.length ? lost : [late]).forEach(v => { at[ids[bus][list[bus].indexOf(v)]].lane = BAD; }); }
        vars.each = `bus = ${bus}`;
        show();
        const lines = [...hit ? ['ret'] : lost.length ? ['before'] : fresh.length ? ['add'] : ['ride'], ...hit || fresh.length || lost.length ? ['ride'] : [], ...kind === 'count' ? ['next'] : [], 'board', 'each', 'take', 'for', 'loop'];
        step(lines, lost.length ? `Bus ${bus} drives in a circle and ${w(BAD, 'also comes to')} ${lost.map(v => w(BAD, v)).join(' ')}, but this version leaves ${lost.length === 1 ? 'it' : 'them'} out.`
          : late !== null ? `From stop ${w(NOW, stop)}, bus ${bus} goes on to ${w(BAD, late)}. This counts as bus number ${buses}, but ${mine.get(stop).bus === bus ? w(BAD, 'it is still the same bus') : w(BAD, `${real.get(late).buses} ${real.get(late).buses === 1 ? 'is' : 'are'} enough`)}.`
          : hit ? `From stop ${w(NOW, stop)}, bus ${bus} goes to ${w(KEPT, target)}, the target. It is bus number ${buses} on the way.`
          : fresh.length ? `From stop ${w(NOW, stop)}, bus ${bus} goes to ${listed(fresh)}. It is bus number ${buses} on the way.` : `From stop ${w(NOW, stop)}, bus ${bus} goes nowhere new.`,
          { depth: k++ ? 2 : 1, edges: chain(stop, NOW), trays: { 0: [tray(bus, odd ? BAD : NOW)] }, ids: [...idsOf(stop), ...ids[bus], ...joined], bad: odd });
        if (hit) { tape.close(bar); return finish(['ret'], wayTo(target)); }
      }
      delete vars.each;
    }
    tape.close(bar);
  }
  return finish(['none']);
}
