/* The page around the scene: input, tabs, code panel, playback. Uses engine.js and scene.js. */

const state = { kind: 'quick', values: [7, 2, 9, 4, 4, 8, 1, 6, 4, 3], fill: '', base: 1, seed: 27, speed: 1 };
const KEEP = 'sort-list-visualizer';
let run = null, step = 0, playing = false, wait = 0, scene = null, lines = new Map, notes = new Map, lineHtml = new Map;

const show = v => `[${v.join(', ')}]`;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const quickWords = { less: 'less', lessDummy: 'less', left: 'less', equal: 'equal', equalDummy: 'equal', pivot: 'equal', pivotNode: 'equal', greater: 'greater', greaterDummy: 'greater', right: 'greater' };
const mergeWords = { a: 'less', left: 'less', b: 'greater', right: 'greater', second: 'greater' };
const tint = (t, words) => esc(t).replace(/(\/\/.*)|\b(import|class|private|public|final|return|new|if|else|while|for|int|null)\b|\b([A-Za-z]\w*)\b/g,
  (m, note, key, id) => note ? `<em>${m}</em>` : key ? `<s>${m}</s>` : Object.hasOwn(words, id) ? `<span class="${words[id]}">${m}</span>` : m);

function drawCode() {
  const words = /merge|bottom/.test(state.kind) ? mergeWords : quickWords;
  lineHtml = new Map;
  $('lines').innerHTML = listing(state.kind).map(({ text, key }) => {
    const body = text.trimStart(), pad = text.length - body.length, html = tint(body, words) || ' ';
    if (key) lineHtml.set(key, html);
    return `<li${key ? ` data-k="${key}"` : ''} style="--in:${pad / 2}"><code><span style="font-size:0">${' '.repeat(pad)}</span>${html}</code></li>`;
  }).join('');
  lines = new Map([...$('lines').querySelectorAll('[data-k]')].map(li => [li.dataset.k, li]));
  notes = new Map;
  $('lines').scrollTop = 0;
}

function drawTabs() {
  const all = Object.keys(KINDS).map(k => [k, k === state.kind ? run : trace(k, state.values, state.seed, false)]);
  const most = Math.max(...all.map(([, t]) => t.work));
  all.forEach(([k, t]) => {
    const b = $('k-' + k);
    b.setAttribute('aria-pressed', k === state.kind);
    b.querySelector('small').textContent = `${t.work} visits, ${k === 'bottom' ? 0 : t.deep} deep`;
    b.querySelector('i').style.setProperty('--w', t.work / most * 100 + '%');
  });
}

function drawFlame() {
  const N = run.steps.length, rows = run.kind === 'bottom' ? 2 : run.deep, pct = x => (x / N * 100).toFixed(3) + '%', tall = 100 / Math.max(rows, 4);
  $('bars').innerHTML = run.calls.map(c => `<i class="${LANE[c.lane]}" style="left:${pct(c.start)};width:${pct(c.end - c.start)};top:${c.depth * tall}%;height:${tall}%"></i>`).join('');
  $('scrub').max = N - 1;
}

const midway = t => {                                 // open part-way through the first split, so the first view shows the idea
  const splits = t.steps.map((s, i) => [s, i]).filter(([s]) => s.call === 0 && /^(lt|gt|eq)A$/.test(s.lines[0]));
  return splits.length ? splits[Math.round(splits.length * .6) - 1][1] : Math.floor(t.steps.length * .35);
};

function build({ code = false, at = 0, quick = false } = {}) {
  run = trace(state.kind, state.values, state.seed);
  if (code) drawCode();
  drawTabs();
  drawFlame();
  $('list').value = $('list').defaultValue = show(state.values);      // the default too: Safari goes back to it when the page is reopened with Back
  $('size').value = $('sizeOut').value = state.values.length;
  fillSize();
  $('reroll').disabled = !KINDS[state.kind].random;
  document.querySelectorAll('[data-fill]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fill === state.fill));
  problem('');
  scene?.setTrace(run, quick);
  go(at === 'midway' ? midway(run) : at, quick ? 0 : .45);
  save();
}

function go(i, dur = .45 / Math.max(1, state.speed * .8)) {
  const N = run.steps.length;
  step = clamp(Math.round(i), 0, N - 1);
  const s = run.steps[step], c = run.calls[s.call], end = step === N - 1;
  $('say').firstElementChild.innerHTML = s.say;
  lines.forEach((li, k) => { li.className = k === s.lines[0] ? 'now' : s.lines.includes(k) ? 'near' : ''; });
  notes.forEach((u, k) => { if (!s.vars[k]) { u.remove(); notes.delete(k); } });
  for (const [k, text] of Object.entries(s.vars)) {
    let u = notes.get(k);
    if (!u) { u = document.createElement('u'); lines.get(k).firstElementChild.append(u); notes.set(k, u); }
    u.textContent = text;
  }
  const li = lines.get(s.lines[0]), box = $('lines'), y = li.offsetTop, tall = box.clientHeight;
  if (y < box.scrollTop + tall * .15 || y > box.scrollTop + tall * .75) box.scrollTo({ top: y - tall * .4, behavior: calm.matches || playing && state.speed > 2 ? 'auto' : 'smooth' });
  $('lineNow').innerHTML = lineHtml.get(s.lines[0]);
  $('callName').textContent = `${c.fn}(${c.args.map(show).join(', ')})`;
  $('workNow').textContent = s.work; $('workAll').textContent = run.work;
  $('deepNow').textContent = run.kind === 'bottom' ? 0 : s.depth;
  $('deepAll').textContent = run.kind === 'bottom' ? 'calls deep' : `of ${run.deep} calls`;
  $('needle').style.left = (step + .5) / N * 100 + '%';
  $('ahead').style.left = (step + 1) / N * 100 + '%';
  $('scrub').value = step;
  $('scrub').setAttribute('aria-valuetext', `Step ${step + 1} of ${N}`);
  $('toStart').disabled = $('prev').disabled = step === 0;
  $('next').disabled = $('over').disabled = end;
  if (end && playing) setPlaying(false);
  setPlayLabel();
  scene?.show(step, dur);
  wake();
}

const ICON = { play: 'M7 4.5v15L20 12z', pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z', again: 'M12 5V1.5L6.5 6.5 12 11V7.5a5.5 5.5 0 1 1-5.4 6.6H4A8 8 0 1 0 12 5z' };
function setPlayLabel() {
  const what = playing ? 'pause' : run && step === run.steps.length - 1 ? 'again' : 'play';
  $('play').firstElementChild.firstElementChild.setAttribute('d', ICON[what]);
  $('play').setAttribute('aria-label', { play: 'Play', pause: 'Pause', again: 'Play again' }[what]);
}
function setPlaying(on) {
  playing = on;
  $('say').setAttribute('aria-live', on ? 'off' : 'polite');
  if (on) { wait = .15; if (step === run.steps.length - 1) go(0); }
  setPlayLabel();
  wake();
}
const nudge = i => { setPlaying(false); go(i); setPlayLabel(); };
const over = () => { let j = step + 1; const d = run.steps[step].depth; while (j < run.steps.length - 1 && run.steps[j].depth > d) j++; nudge(j); };

let raf = 0, last = 0, late = 0;
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(now) {
  raf = 0;
  const gap = (now - last) / 1000, dt = clamp(gap, 0, .05);
  last = now;
  if (playing && (wait -= dt) <= 0) { wait += .95 / state.speed; go(step + 1); }
  const busy = scene?.update(dt);
  if ((playing || busy) && !raf) raf = requestAnimationFrame(frame);
  // under 25 frames a second for a while: this graphics chip gets simpler blocks, then fewer pixels
  late = gap > .04 && gap < 1 ? late + 1 : Math.max(0, late - 1);
  if (late > 20 && detail && scene && built === mounts) { detail--; mount(); }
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

/* ---- playback ---- */
$('play').addEventListener('click', () => setPlaying(!playing));
$('toStart').addEventListener('click', () => nudge(0));
$('prev').addEventListener('click', () => nudge(step - 1));
$('next').addEventListener('click', () => nudge(step + 1));
$('over').addEventListener('click', over);
$('speed').addEventListener('change', () => { state.speed = +$('speed').value; wait = Math.min(wait, .95 / state.speed); save(); });
$('scrub').addEventListener('input', () => nudge(+$('scrub').value));
const flame = $('flame'), scrubTo = e => { const r = flame.getBoundingClientRect(); setPlaying(false); go(Math.floor((e.clientX - r.left) / r.width * run.steps.length), .14); setPlayLabel(); };
flame.addEventListener('pointerdown', e => { flame.setPointerCapture(e.pointerId); scrubTo(e); });
flame.addEventListener('pointermove', e => { if (flame.hasPointerCapture(e.pointerId)) scrubTo(e); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,select')) return;
  const k = { ArrowLeft: () => nudge(step - 1), ArrowRight: () => nudge(step + 1), ArrowDown: over, Home: () => nudge(0), End: () => nudge(run.steps.length - 1), ' ': () => setPlaying(!playing) }[e.key];
  if (!k || e.key === ' ' && e.target.closest('button')) return;
  e.preventDefault();
  k();
});
document.addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); });
$('copy').addEventListener('click', async () => {
  const text = listing(state.kind).map(l => l.text).join('\n');
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch { ok = false; }
  $('copy').textContent = ok ? 'Copied' : 'Copy blocked';
  setTimeout(() => { $('copy').textContent = 'Copy code'; }, 1600);
});

/* ---- remember the last list and settings in this browser ---- */
const pack = () => ({ kind: state.kind, values: state.values, fill: state.fill, base: state.base, seed: state.seed, speed: state.speed });
function save() { try { localStorage.setItem(KEEP, JSON.stringify(pack())); } catch { /* storage can be off */ } }
function unpack(d) {
  if (!d || typeof d !== 'object') return;
  if (Object.hasOwn(KINDS, d.kind)) state.kind = d.kind;
  if (Array.isArray(d.values) && d.values.length > 1 && d.values.length < 33 && d.values.every(x => Number.isInteger(x) && Math.abs(x) <= 1e5)) state.values = d.values;
  if (['', 'random', 'sorted', 'reversed', 'repeats'].includes(d.fill)) state.fill = d.fill;
  for (const k of ['base', 'seed']) if (Number.isInteger(d[k])) state[k] = d[k];
  if ([.5, 1, 2, 4, 8].includes(d.speed)) state.speed = d.speed;
}
function boot() {
  try { unpack(JSON.parse(localStorage.getItem(KEEP))); } catch { /* nothing saved */ }
  $('speed').value = state.speed;
  build({ code: true, at: 'midway' });
}
boot();

/* ---- the 3D view joins when three.js arrives; the code and steps work without it ---- */
const three = $('three'), flat = why => { $('no3d').textContent = why; $('no3d').hidden = false; };
const missing = () => flat('three.js did not load, so there is no 3D view. The code and steps still work.');
setTimeout(() => { if (!scene && $('no3d').hidden) flat('Loading the 3D view…'); }, 1000);
const palette = () => theme.dark ? NIGHT : DAY;
let detail = matchMedia('(pointer: coarse)').matches ? 1 : 2, mounts = 0, built = 0;

// on wide screens the playback pane floats over the scene, so the camera frames what is above it
function shelve(s = scene) {
  const under = $('stage').getBoundingClientRect().bottom - $('dock').getBoundingClientRect().top;
  s?.shelf(under > 8 ? under : 0);
}
new ResizeObserver(() => shelve()).observe($('dock'));

// makes the scene, at the start and again when its drawing is lost or has to get simpler; an older one stays up until the new one can draw
async function mount() {
  if (!window.THREE) return;
  const turn = ++mounts, names = document.createElement('div'), drawn = run;
  let next;
  names.style.visibility = 'hidden';                  // names are measured as they are made, so they need a layout
  $('tags').append(names);
  try { next = makeScene($('stage'), names, wake, palette(), detail); }
  catch {
    names.remove();
    built = turn;
    return scene || flat('This browser has WebGL turned off, so there is no 3D view. The code and steps still work.');
  }
  detail = next.detail;
  shelve(next);
  next.setTrace(run, true);
  next.show(step, 0);
  await next.ready();
  if (turn !== mounts) return next.dispose();         // a newer one is on its way
  if (drawn !== run) next.setTrace(run, true);        // the list changed meanwhile
  next.dress(palette());                              // and so may have the theme
  next.show(step, 0);
  const old = scene, seen = old?.camera();
  if (seen?.manual || seen?.turned || seen?.top) next.setCamera(seen);
  next.listen(on => { $('resetView').hidden = !on; }, on => { $('topView').textContent = on ? 'From the side' : 'From above'; $('topView').setAttribute('aria-pressed', on); }, mount);
  scene = next;
  built = turn;
  late = 0;
  shelve();
  scene.update(0);
  old?.dispose();
  names.style.visibility = '';
  $('no3d').hidden = true;
  $('views').hidden = false;
  wake();
}
$('resetView').addEventListener('click', () => scene.reset());
$('topView').addEventListener('click', () => scene.flip());
addEventListener('themechange', () => { scene?.dress(palette()); wake(); });
three.addEventListener('error', missing);
if (window.THREE) mount(); else three.addEventListener('load', mount);
addEventListener('load', () => { if (!window.THREE) missing(); });
