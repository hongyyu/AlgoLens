/* The input and the tabs of Sort List. The rest of the page is in ../shared/player.js. */

const KEEP = 'sort-list-visualizer', state = { kind: 'quick', values: [7, 2, 9, 4, 4, 8, 1, 6, 4, 3], fill: '', base: 1, seed: 27, speed: 1 };
const show = v => `[${v.join(', ')}]`;
const quickWords = { less: 'less', lessDummy: 'less', left: 'less', equal: 'equal', equalDummy: 'equal', pivot: 'equal', pivotNode: 'equal', greater: 'greater', greaterDummy: 'greater', right: 'greater' };
const mergeWords = { a: 'less', left: 'less', b: 'greater', right: 'greater', second: 'greater' };
const words = () => /merge|bottom/.test(state.kind) ? mergeWords : quickWords;
const makeRun = () => trace(state.kind, state.values, state.seed);
const midway = t => {                                 // open part-way through the first split, so the first view shows the idea
  const splits = t.steps.map((s, i) => [s, i]).filter(([s]) => s.call === 0 && /^(lt|gt|eq)A$/.test(s.lines[0]));
  return splits.length ? splits[Math.round(splits.length * .6) - 1][1] : Math.floor(t.steps.length * .35);
};

function fillIn() {
  const all = Object.keys(KINDS).map(k => [k, k === state.kind ? run : trace(k, state.values, state.seed, false)]);
  const most = Math.max(...all.map(([, t]) => t.work));
  all.forEach(([k, t]) => {
    const b = $('k-' + k);
    b.setAttribute('aria-pressed', k === state.kind);
    b.querySelector('small').textContent = `${t.work} visits, ${k === 'bottom' ? 0 : t.deep} deep`;
    b.querySelector('i').style.setProperty('--w', t.work / most * 100 + '%');
  });
  $('list').value = $('list').defaultValue = show(state.values);      // the default too: Safari goes back to it when the page is reopened with Back
  $('size').value = $('sizeOut').value = state.values.length;
  fillSize();
  $('reroll').disabled = !KINDS[state.kind].random;
  document.querySelectorAll('[data-fill]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fill === state.fill));
  problem('');
}

function readout(s) {
  const c = run.calls[s.call];
  $('callName').textContent = `${c.fn}(${c.args.map(show).join(', ')})`;
  $('workNow').textContent = s.work; $('workAll').textContent = run.work;
  $('deepNow').textContent = run.kind === 'bottom' ? 0 : s.depth;
  $('deepAll').textContent = run.kind === 'bottom' ? 'calls deep' : `of ${run.deep} calls`;
}

/* ---- lists ---- */
function makeList(fill, n) {
  const r = rng(state.base * 7919), few = [3, 5, 8];
  const v = Array.from({ length: n }, () => fill === 'repeats' ? few[Math.floor(r() * 3)] : 1 + Math.floor(r() * 30));
  return fill === 'sorted' ? v.sort((a, b) => a - b) : fill === 'reversed' ? v.sort((a, b) => b - a) : v;
}
function problem(text) { $('listError').textContent = text; $('listError').hidden = !text; $('list').toggleAttribute('aria-invalid', !!text); }
function useTyped() {
  const bits = $('list').value.replace(/[\[\]{}]/g, ' ').split(/[\s,]+/).filter(Boolean);
  if (bits.length < 2 || bits.length > 32) return problem(`Type 2 to 32 numbers. This list has ${bits.length}.`);
  const bad = bits.find(b => !/^-?\d+$/.test(b) || Math.abs(b) > 1e5);
  if (bad !== undefined) return problem(`"${bad}" won't work. Use whole numbers from -100000 to 100000.`);
  const v = bits.map(Number);
  if (v.join() === state.values.join()) return problem('');
  setPlaying(false);
  Object.assign(state, { values: v, fill: '' });
  build();
}
$('listForm').addEventListener('submit', e => { e.preventDefault(); useTyped(); $('list').blur(); });
$('list').addEventListener('change', useTyped);
document.querySelectorAll('[data-fill]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.fill, n = state.values.length;
  if (f === 'sorted' || f === 'reversed') state.values = [...state.values].sort((x, y) => f === 'sorted' ? x - y : y - x);
  else { state.base = 1 + Math.floor(Math.random() * 1e6); state.values = makeList(f, n); }
  state.fill = f;
  setPlaying(false);
  build();
}));
let sizing = 0;
function fillSize() { $('size').style.setProperty('--p', ($('size').value - 2) / 30 * 100 + '%'); }   // the dark part of the slider
$('size').addEventListener('input', () => {
  $('sizeOut').value = $('size').value;
  fillSize();
  cancelAnimationFrame(sizing);
  sizing = requestAnimationFrame(() => { state.fill = state.fill || 'random'; state.values = makeList(state.fill, +$('size').value); setPlaying(false); build({ quick: true }); });
});
$('reroll').addEventListener('click', () => { state.seed = 1 + Math.floor(Math.random() * 1e9); setPlaying(false); build(); });
document.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.kind === state.kind) return;
  state.kind = b.dataset.kind;
  const on = playing;
  build({ code: true });
  b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  setPlaying(on);
}));

function unpack(d) {
  if (!d || typeof d !== 'object') return;
  if (Object.hasOwn(KINDS, d.kind)) state.kind = d.kind;
  if (Array.isArray(d.values) && d.values.length > 1 && d.values.length < 33 && d.values.every(x => Number.isInteger(x) && Math.abs(x) <= 1e5)) state.values = d.values;
  if (['', 'random', 'sorted', 'reversed', 'repeats'].includes(d.fill)) state.fill = d.fill;
  for (const k of ['base', 'seed']) if (Number.isInteger(d[k])) state[k] = d[k];
  if ([.5, 1, 2, 4, 8].includes(d.speed)) state.speed = d.speed;
}
start();
