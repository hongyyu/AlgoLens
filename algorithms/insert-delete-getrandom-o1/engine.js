/* Insert Delete GetRandom O(1), with no drawing in this file. trace(kind, { list }) runs the real algorithm on a list of calls and records
   every step on a tape from ../shared/board.js. listing(kind) is the Java shown beside it. */
const KINDS = { swap: {}, shift: {}, stale: {}, back: {} };

const swapJava = kind => `import java.util.*;

class RandomizedSet {
    private final List<Integer> nums = new ArrayList<>();§list
    // Where each number stands in the list
    private final Map<Integer, Integer> place = new HashMap<>();§map
    private final Random random = new Random();

    public boolean insert(int val) {§insert
        if (place.containsKey(val)) return false;§has
        place.put(val, nums.size());§put
        nums.add(val);§add
        return true;
    }

    public boolean remove(int val) {§remove
        if (!place.containsKey(val)) return false;§hasNot
        int hole = place.${kind === 'back' ? 'remove' : 'get'}(val), last = nums.get(nums.size() - 1);§hole
        // The last number goes into the hole, so all the others can stay
        nums.set(hole, last);§move
${{ stale: '        // Mistake: the map still has the place where the last number was before', back: '        // Mistake: if val is the last number itself, this puts it back into the map\n        place.put(last, hole);§update' }[kind] || '        place.put(last, hole);§update'}
        nums.remove(nums.size() - 1);§shrink
${kind === 'back' ? '' : '        place.remove(val);§forget\n'}        return true;
    }

    public int getRandom() {§getRandom
        return nums.get(random.nextInt(nums.size()));§pick
    }
}`;
const shiftJava = `import java.util.*;

class RandomizedSet {
    private final List<Integer> nums = new ArrayList<>();§list
    private final Random random = new Random();

    public boolean insert(int val) {§insert
        // The list has to look at every number
        if (nums.contains(val)) return false;§has
        return nums.add(val);§add
    }

    public boolean remove(int val) {§remove
        // It looks for the number, and then all behind it move up
        return nums.remove(Integer.valueOf(val));§shrink
    }

    public int getRandom() {§getRandom
        return nums.get(random.nextInt(nums.size()));§pick
    }
}`;
const listing = kind => javaLines(kind === 'shift' ? shiftJava : swapJava(kind));

/* ---- what each version costs ---- */
const ALL_QUICK = { 'insert, remove, getRandom': { worst: '1' } };
const COSTS = {
  swap: {
    time: { calls: ALL_QUICK, why: 'The map knows where every number stands, so nobody has to search. The last number fills the hole, so nothing has to move up.' },
    space: { worst: 'n', why: 'The list and the map both hold all n numbers.' }
  },
  shift: {
    time: { calls: { 'insert, remove': { worst: 'n' }, getRandom: { worst: '1' } }, why: 'insert has to look through the list to see if the number is there. remove looks for it too, and then all numbers behind it move up.' },
    space: { worst: 'n', why: 'The list holds all n numbers.' }
  },
  stale: {
    time: { calls: ALL_QUICK, why: 'The same as List and map. Only one step in remove is missing.' },
    space: { worst: 'n', why: 'The list and the map both hold all n numbers.' }
  },
  back: {
    time: { calls: ALL_QUICK, why: 'The same as List and map. Only the order of the steps in remove is different.' },
    space: { worst: 'n', why: 'The list and the map both hold all n numbers.' }
  },
  note: 'It takes both to be quick everywhere. A list alone has to search, and a map alone cannot pick a number at random.'
};

const SEED = 2;                                       // so the same calls always get the same random numbers

// what the calls should return. null: any number that is there would do
function answersOf(list) {
  const there = new Set;
  return list.map(([name, x]) => name === 'insert' ? !there.has(x) && !!there.add(x) : name === 'remove' ? there.delete(x) : null);
}

function trace(kind, { list }, record = true) {
  const tape = makeTape(record), { at, vars, snap } = tape, NEW = GREATER, KEPT = LESS, BAD = EQUAL, mapped = kind !== 'shift', stale = kind === 'stale', back = kind === 'back', random = rng(SEED), wants = answersOf(list), there = new Set;        // there: what is really in the set
  const values = new Set(list.flatMap(([, x]) => x ?? [])).size, LINE = mapped ? 1 : 0, SHOWN = LINE + 1, series = makeSeries(tape, SHOWN, list, wants, 7), cols = Math.max(values, 4);
  const board = { sheets: [...mapped ? [{ name: 'place', cols: cols + 1, rows: 2, pitch: 1.15, print: [[0, 'num', 0], [0, 'place', 1]] }] : [], { name: 'nums', cols, index: true }, series.sheet(Math.max(series.count, 4))] }, all = tape.open(IN, 0);
  const map = mapped ? makeMap(tape, 0) : null, nums = [], ids = [];               // nums is the list as Java has it, and ids are its blocks
  let work = 0, broken = false;
  const step = (lines, say, more) => snap(lines, say, { ...series.now, work, size: nums.length, on: LINE, ...more });
  const seat = () => ids.forEach((id, col) => Object.assign(at[id], { sheet: LINE, row: 0, col, level: 0 }));
  const plain = () => { ids.forEach(id => { at[id].lane = IN; }); map?.all.forEach(id => { at[id].lane = IN; }); };
  const note = () => { vars.list = `[${nums.join(', ')}]`; if (mapped) vars.map = map.text(); };
  const mark = (blocks, lane) => blocks.forEach(id => { if (id !== undefined) at[id].lane = lane; });
  const give = value => { if (wants[turn] === null) wants[turn] = there.has(value) ? value : 'gone'; return series.give(value); };
  const fail = (lines, say, blocks = []) => { broken = true; const { id } = series.give('error'); note(); step(lines, say, { on: SHOWN, ids: [id, ...blocks], bad: true }); };
  let turn = -1;

  step(mapped ? ['list', 'map'] : ['list'], mapped ? 'The numbers stand in a list, so one can be picked at random. A map knows where each one is.' : 'The numbers stand in a list, so one can be picked at random. There is nothing else.');
  note();

  for (const call of list) {
    const [name, x] = call;
    turn++;
    series.begin(name === 'insert' ? NEW : name === 'remove' ? KEPT : IN, callText(call));
    plain();
    if (name !== 'getRandom') vars[name] = `val = ${x}`;
    if (name === 'insert') {
      const n = nums.length, has = mapped ? map.has(x) : nums.includes(x), real = there.has(x);
      work += mapped ? 1 : has ? nums.indexOf(x) + 1 : n + 1;
      if (has) {
        const p = mapped ? map.get(x) : nums.indexOf(x), wrong = !real, blocks = mapped ? map.ids(x) : [ids[p]];
        if (!mapped) mark(ids.slice(0, p), KEPT);
        mark(blocks, wrong ? BAD : NEW);
        if (!wrong) mark([ids[p]], NEW);
        const { id } = give(false);
        step(['has', 'insert'], wrong ? `The map says that ${w(BAD, x)} is there already, so insert returns ${w(BAD, 'false')}. But it was removed before.` : mapped ? `${w(NEW, x)} is in the map already, so insert returns ${w(KEPT, 'false')}.` : `insert looks at ${count(p + 1, 'number')} until it finds ${w(NEW, x)}. So it returns ${w(KEPT, 'false')}.`, { on: SHOWN, ids: [id, ...blocks, ids[p]].filter(id => id !== undefined), bad: wrong });
      } else {
        mark(ids, mapped ? IN : KEPT);
        nums.push(x); there.add(x);
        const mine = tape.add(x, { sheet: LINE, col: n, lane: NEW });
        ids.push(mine);
        if (mapped) mark(map.put(x, n, mine), NEW);
        note();
        const { id } = give(true);
        step(mapped ? ['add', 'put', 'has', 'insert'] : ['add', 'has', 'insert'], mapped ? `${w(NEW, x)} is not in the map, so it goes to the end of the list. The map notes its place, ${n}.` : n ? `insert looks at ${n === 1 ? 'the one number' : `all ${n} numbers`} first. ${w(NEW, x)} is not there, so it goes to the end.` : `The list is empty, so ${w(NEW, x)} is the first number.`, { ids: [mine, ...mapped ? map.ids(x) : [], id] });
      }
    } else if (name === 'remove') {
      const real = there.delete(x);
      if (!mapped) {
        const p = nums.indexOf(x), n = nums.length;
        if (p < 0) {
          work += n;
          mark(ids, KEPT);
          const { id } = give(false);
          step(['shrink', 'remove'], n ? `remove looks at ${n === 1 ? 'the one number' : `all ${n} numbers`}, but ${x} is not there. So it returns ${w(KEPT, 'false')}.` : `The list is empty, so remove returns ${w(KEPT, 'false')}.`, { on: SHOWN, ids: [id, ...ids] });
        } else {
          work += n;
          mark(ids.slice(0, p), KEPT); mark([ids[p]], NEW);
          step(['shrink', 'remove'], `remove looks at ${count(p + 1, 'number')} until it finds ${w(NEW, x)}, at place ${p}.`, { ids: [ids[p], ...ids] });
          plain();
          nums.splice(p, 1); at[ids[p]].gone = true; ids.splice(p, 1);
          seat();
          mark(ids.slice(p), KEPT);
          note();
          const { id } = give(true);
          step(['shrink', 'remove'], n - 1 - p ? `Then ${n - 1 - p === 1 ? 'the number' : `the ${n - 1 - p} numbers`} behind it ${n - 1 - p === 1 ? 'moves' : 'move'} up, and remove returns ${w(KEPT, 'true')}.` : `Nothing stands behind it, so nothing has to move. remove returns ${w(KEPT, 'true')}.`, { ids: [id, ...ids] });
        }
      } else if (!map.has(x)) {
        work++;
        const { id } = give(false);
        step(['hasNot', 'remove'], `${x} is not in the map, so remove returns ${w(KEPT, 'false')}.`, { on: SHOWN, ids: [id] });
      } else {
        const hole = map.get(x), last = nums.at(-1), end = nums.length - 1, off = nums[hole] !== x;           // off: the map is wrong about its place
        vars.hole = `hole = ${hole}, last = ${last ?? 'none'}`;
        mark(map.ids(x), off ? BAD : NEW); mark([ids[hole]], off ? BAD : NEW);
        if (hole !== end) mark([ids[end]], KEPT);
        if (hole > end) {
          fail(['move', 'hole', 'remove'], `The map says that ${w(BAD, x)} is at place ${hole}. But the list is shorter, so Java stops with ${w(BAD, 'an error')}.`, map.ids(x));
          delete vars.hole;
          series.end();
          break;
        }
        step(['hole', 'hasNot', 'remove'], off ? `The map says that ${w(BAD, x)} is at place ${hole}. But now ${w(BAD, nums[hole])} stands there.` : `The map says that ${w(NEW, x)} is at place ${hole}. ${hole === end ? 'That is the last place.' : `The last number is ${w(KEPT, last)}.`}`, { ids: [ids[hole], ids[end], ...map.ids(x)], bad: off });
        const out = nums[hole];                         // the number that really goes. If the map is wrong, it is another one
        work += hole === end ? 1 : 2;
        plain();
        // the last number takes the place, and what stood there goes
        nums[hole] = last; nums.pop();
        at[ids[hole]].gone = true;
        if (hole !== end) { const mover = ids.pop(); ids[hole] = mover; mark([mover], KEPT); } else ids.pop();
        seat();
        map.remove(x);
        const again = back && last === x;                                       // it comes back into the map
        let note2 = [];
        if (!stale && (last !== x || back)) note2 = map.put(last, hole);
        const old = stale && last !== x && map.has(last) ? map.get(last) : undefined;
        if (stale && last !== x) note2 = map.ids(last);
        const bad = again || off || old !== undefined && old !== nums.indexOf(last) || !real;
        mark(note2, KEPT);
        for (const key of [last, out]) if (map.has(key) && nums[map.get(key)] !== key) mark(map.ids(key), BAD);              // where the map is wrong now
        if (off) mark([ids[nums.indexOf(x)]], BAD);
        note();
        const { id, right } = give(true);
        step(hole === end && !back ? ['shrink', 'forget'] : stale ? ['move', 'shrink', 'forget'] : back ? ['update', 'move', 'shrink'] : ['move', 'update', 'shrink', 'forget'],
          !right ? `So ${w(BAD, out)} leaves the list, and remove returns ${w(BAD, 'true')}. But ${x} was removed before.`
            : off ? `So ${w(BAD, out)} leaves the list instead, and ${w(BAD, x)} is still in it.${hole === end ? '' : ` ${last} takes the place.`}`
            : again ? `So it can just go. But then the map gets ${w(BAD, x)} ${w(BAD, 'back')}, with the place ${hole}.`
            : hole === end ? `So it can just go, and remove returns ${w(KEPT, 'true')}.`
            : bad ? `${w(KEPT, last)} goes into the hole. But the map ${w(BAD, `still says ${old}`)} for it.` : `${w(KEPT, last)} goes into the hole, and the map notes its new place, ${hole}. All the others can stay.`, { ids: [...ids[hole] === undefined ? [] : [ids[hole]], ...note2, id], bad });
        delete vars.hole;
      }
    } else {
      const n = nums.length;
      if (!n) { fail(['pick', 'getRandom'], `The list is empty, so Java stops with ${w(BAD, 'an error')}. But the set should have ${count(there.size, 'number')}.`); series.end(); break; }
      const k = Math.floor(random() * n), v = nums[k];
      work++;
      const { id, right } = give(v);
      mark([ids[k]], right ? KEPT : BAD);
      vars.pick = `place ${k}`;
      step(['pick', 'getRandom'], right ? `random picks place ${k}, so getRandom returns ${w(KEPT, v)}.` : `random picks place ${k}, so getRandom returns ${w(BAD, v)}. But that number was removed before.`, { on: SHOWN, ids: [id, ids[k]], bad: !right });
      delete vars.pick;
    }
    delete vars[name];
    series.end();
  }

  plain();
  const wrong = broken ? 1 : series.wrong();
  step(['list'], broken ? `The ${w(BAD, 'error')} ends the program, because ${stale ? 'the map was wrong about a place' : 'the map had a number that was gone'}.` : wrong ? `${count(wrong, 'answer is', 'answers are')} ${w(BAD, 'wrong')}, because ${stale ? 'the map was wrong about a place' : 'the map had a number that was gone'}.`
    : stale ? 'Right by luck: no answer came from a place that was wrong in the map.' : back ? 'Right by luck: nobody asked for a number that came back into the map.' : mapped ? 'Done. Every call took the same short time, however many numbers there are.' : `Done. With more numbers, insert and remove would take longer and longer.`, { on: SHOWN, bad: wrong > 0 });
  tape.close(all);
  return { kind, list, steps: tape.steps, calls: tape.calls, blocks: tape.blocks, board, answer: series.got, want: wants, right: !wrong, broken, work };
}
