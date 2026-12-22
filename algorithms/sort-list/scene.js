/* The three.js scene. Uses LANE from engine.js.
   setTrace(run) builds the terraces for one run, show(step) moves everything to that step. */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 4 * t * t * t : 1 - ((2 - 2 * t) ** 3) / 2;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);

/* ---------- the scene: x is list order, y drops and z moves forward one terrace per nested call ---------- */
function makeScene(stage, tagBox, wake) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hex = c => new THREE.Color(c);
  const ROW = 3.2, DROP = .7, BACK = .8, FRONT = 2.4, MOST = 32;
  const HUE = ['#d5e6f6', '#7debd0', '#ff5c8a', '#ffd58a', '#ffffff'].map(hex);
  const sea = hex('#0a2540'), shallow = hex('#5aaee6'), abyss = hex('#1a4d78');
  const TILE = ['#5aaee6', '#2fb39a', '#d03a6b', '#d59a45'].map(hex);
  const floorOf = drop => abyss.clone().lerp(shallow, .8 ** drop);

  const gl = new THREE.WebGLRenderer({ antialias: true });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  gl.setClearColor('#0a2540');
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.prepend(gl.domElement);
  const canvas = gl.domElement, world = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -400, 400);

  // one sun from the front right, blue light everywhere else: tops bright, fronts paler, sides deep
  const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b);
  world.add(new THREE.AmbientLight(lin(.36, .5, .68), Math.PI));
  const sun = new THREE.DirectionalLight(lin(.77, .6, .39), Math.PI), sunDir = V(.42, 1, .55).normalize();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .03;
  world.add(sun, sun.target);

  /* ---- shapes ---- */
  const cache = make => { const m = new Map; return k => { if (!m.has(k)) m.set(k, make(k)); return m.get(k); }; };
  function cutBox(w, h, d, c) {                       // a box with cut edges, standing on y = 0
    const pos = [], nor = [], A = V(), B = V(), N = V();
    const v = (x, y, z, k) => [x * (w / 2 - (k === 0 ? 0 : c)), y > 0 ? h - (k === 1 ? 0 : c) : k === 1 ? 0 : c, z * (d / 2 - (k === 2 ? 0 : c))];
    const tri = (a, b, q) => {
      N.crossVectors(A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), B.set(q[0] - a[0], q[1] - a[1], q[2] - a[2])).normalize();
      if (N.x * a[0] + N.y * (a[1] - h / 2) + N.z * a[2] < 0) { N.negate(); [b, q] = [q, b]; }
      pos.push(...a, ...b, ...q);
      for (let i = 0; i < 3; i++) nor.push(N.x, N.y, N.z);
    };
    const quad = (a, b, q, r) => { tri(a, b, q); tri(a, q, r); };
    for (const s of [1, -1]) {
      quad(v(s, 1, 1, 0), v(s, 1, -1, 0), v(s, -1, -1, 0), v(s, -1, 1, 0));
      quad(v(1, s, 1, 1), v(1, s, -1, 1), v(-1, s, -1, 1), v(-1, s, 1, 1));
      quad(v(1, 1, s, 2), v(-1, 1, s, 2), v(-1, -1, s, 2), v(1, -1, s, 2));
      for (const t of [1, -1]) {
        quad(v(s, t, 1, 0), v(s, t, -1, 0), v(s, t, -1, 1), v(s, t, 1, 1));
        quad(v(1, s, t, 1), v(-1, s, t, 1), v(-1, s, t, 2), v(1, s, t, 2));
        quad(v(s, 1, t, 0), v(s, -1, t, 0), v(s, -1, t, 2), v(s, 1, t, 2));
        for (const u of [1, -1]) tri(v(s, t, u, 0), v(s, t, u, 1), v(s, t, u, 2));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return g;
  }
  const slabGeo = cache(n => cutBox(n - .08, 7, ROW - .08, .06).translate(0, -7, 0));
  const tileGeo = cache(n => new THREE.PlaneGeometry(n - .2, 1.34).rotateX(-Math.PI / 2));
  const ringGeo = cache(n => {
    const x = n / 2 - .1, y = ROW / 2 - .1, t = .075, box = (X, Y) => [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(p => new THREE.Vector2(...p));
    const f = new THREE.Shape(box(x, y));
    f.holes.push(new THREE.Path(box(x - t, y - t)));
    return new THREE.ShapeGeometry(f).rotateX(-Math.PI / 2);
  });
  const sink = m => {                                 // terrace sides dissolve into the sea
    m.onBeforeCompile = s => {
      s.uniforms.uSea = { value: sea };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDown;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDown = -position.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDown;\nuniform vec3 uSea;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uSea, smoothstep(.1, 5.2, vDown));');
    };
    return m;
  };

  /* ---- number faces ---- */
  const digits = new Map;
  function numberTex(v) {
    if (digits.has(v)) return digits.get(v);
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = 192; c.height = 128;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    tex.draw = () => {
      const t = String(v).replace('-', '\u2212');
      let px = 122;
      x.clearRect(0, 0, 192, 128);
      x.font = `800 ${px}px Recursive, system-ui, sans-serif`;
      px = Math.min(px, px * 180 / x.measureText(t).width);
      x.font = `800 ${px}px Recursive, system-ui, sans-serif`;
      x.fillStyle = '#0a2540'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(t, 96, 68);
      tex.needsUpdate = true;
    };
    tex.draw();
    digits.set(v, tex);
    return tex;
  }
  document.fonts?.load('800 80px Recursive', '0123456789').then(() => { digits.forEach(t => t.draw()); wake(); }).catch(() => {});
  const faceGeo = new THREE.PlaneGeometry(.66, .44), lidGeo = new THREE.PlaneGeometry(.66, .44).rotateX(-Math.PI / 2);

  /* ---- depth contours around the foot of the terrain, as on a sea chart ---- */
  const sheet = document.createElement('canvas'), chartTex = new THREE.CanvasTexture(sheet), RINGS = [[7.4, .1], [5.3, .15], [3.6, .2], [2.2, .26], [1, .34]];
  chartTex.colorSpace = THREE.SRGBColorSpace;
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: chartTex, transparent: true, depthWrite: false }));
  chart.renderOrder = -1;
  world.add(chart);
  function drawChart(list) {
    const pad = 9, W = tr.values.length + pad * 2, H = (Math.max(...list.map(c => c.level)) + 1) * ROW + pad * 2, px = Math.min(48, 1500 / Math.max(W, H)), x = sheet.getContext('2d');
    sheet.width = Math.ceil(W * px); sheet.height = Math.ceil(H * px);
    x.scale(px, px); x.translate(pad, pad); x.lineJoin = 'round';
    for (const [far, alpha] of RINGS) for (const [mode, wide] of [['source-over', far * 2 + .07], ['destination-out', far * 2]]) {
      x.globalCompositeOperation = mode; x.strokeStyle = x.fillStyle = mode === 'source-over' ? `rgba(143,211,255,${alpha})` : '#000'; x.lineWidth = wide;
      x.beginPath();
      list.forEach(c => x.rect(c.lo, c.level * ROW, c.n, ROW));
      x.stroke(); x.fill();
    }
    chartTex.dispose(); chartTex.needsUpdate = true;
    chart.scale.set(W, 1, H);
    chart.position.set(W / 2 - pad, -Math.max(...list.map(c => c.drop)) * DROP - 5, H / 2 - pad);
  }

  /* ---- state ---- */
  let tr = null, idx = 0, clock = 0, blocks = [], slabs = [], whole = [], focus = [], key = '', jump = true;
  let w = 1, h = 1, manual = false, turned = false, top = false, over = 0;
  const home = { az: -.36, el: .78 }, above = { az: 0, el: 1.53 };
  const view = { a: 0, b: 0, z: 30, az: home.az, el: home.el }, goal = { a: 0, b: 0, z: 30, az: home.az, el: home.el };
  const R = V(), U = V(), C = V();
  const live = new THREE.Group(), terrain = new THREE.Group();
  world.add(terrain, live);

  /* ---- next pointers: every arc shares one mesh, rebuilt from the live node positions ---- */
  const SEG = 18, RAD = 6, per = (SEG + 1) * RAD;
  const lp = new Float32Array(MOST * per * 3), lu = new Float32Array(MOST * per), ld = new Float32Array(MOST * per), li = [];
  for (let l = 0; l < MOST; l++) for (let s = 0; s < SEG; s++) for (let r = 0; r < RAD; r++) {
    const a = l * per + s * RAD + r, b = l * per + s * RAD + (r + 1) % RAD;
    li.push(a, b, a + RAD, b, b + RAD, a + RAD);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage));
  lg.setAttribute('aU', new THREE.BufferAttribute(lu, 1).setUsage(THREE.DynamicDrawUsage));
  lg.setAttribute('aDash', new THREE.BufferAttribute(ld, 1).setUsage(THREE.DynamicDrawUsage));
  lg.setIndex(li);
  const arcs = new THREE.Mesh(lg, new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: 'attribute float aU; attribute float aDash; varying float vU; varying float vDash; void main(){ vU = aU; vDash = aDash; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float vU; varying float vDash; void main(){ if (vDash > .5 && fract(vU * vDash) > .55) discard; gl_FragColor = vec4(1.); }'
  }));
  const tips = new THREE.InstancedMesh(new THREE.ConeGeometry(.1, .23, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MOST);
  arcs.frustumCulled = tips.frustumCulled = false;
  world.add(arcs, tips);
  const links = Array.from({ length: MOST }, () => ({ to: -1, e0: V(), end: V(), v0: 0, vis: 0, t0: 0, dur: 0, moved: false, stale: false }));
  const P0 = V(), P3 = V(), Q1 = V(), Q2 = V(), dir = V(), side = V(), T = V(), N = V(), pt = V(), up = V(0, 1, 0), quat = new THREE.Quaternion(), mat = new THREE.Matrix4(), one = V(1, 1, 1), nil = new THREE.Matrix4().makeScale(0, 0, 0);

  function drawLinks() {
    let busy = false;
    const thick = Math.max(.034, 1.05 / view.z), inset = .17 + .16 * over;
    for (let l = 0; l < MOST; l++) {
      const k = links[l], from = blocks[l];
      const t = k.dur ? clamp((clock - k.t0) / k.dur) : 1, e = ease(t);
      if (t < 1) busy = true;
      k.vis = from ? k.v0 + ((k.to >= 0 ? 1 : 0) - k.v0) * e : 0;
      if (k.vis < .01) { lp.fill(0, l * per * 3, (l + 1) * per * 3); tips.setMatrixAt(l, nil); continue; }
      const goalB = blocks[k.to];
      if (goalB) pt.copy(goalB.g.position).y += goalB.h; else pt.copy(from.g.position).y += from.h;
      P0.copy(from.g.position).y += from.h;
      const aim = k.moved ? P3.copy(k.e0).lerp(pt, e) : P3.copy(pt);
      dir.subVectors(aim, P0).setY(0);
      const flat = dir.length();
      if (flat < .02) dir.set(1, 0, 0); else dir.divideScalar(flat);
      if (goalB && !(k.moved && t < .5)) P3.addScaledVector(dir, -inset * (k.moved ? 2 * t - 1 : 1));
      k.end.copy(P3);
      P0.addScaledVector(dir, inset * Math.min(1, flat));
      const lift = Math.max(P0.y, P3.y) + .2 + Math.min(1.5, flat * .15);
      Q1.copy(P0).addScaledVector(dir, flat * .16).setY(P0.y + (lift - P0.y) * 1.33);
      Q2.copy(P3).addScaledVector(dir, -flat * .16).setY(P3.y + (lift - P3.y) * 1.33);
      T.subVectors(P3, Q2).normalize();
      quat.setFromUnitVectors(up, T);
      tips.setMatrixAt(l, mat.compose(pt.copy(P3).addScaledVector(T, -.11), quat, one.setScalar(k.vis * clamp(thick / .034, 1, 1.5))));
      P3.addScaledVector(T, -.2);
      side.crossVectors(up, dir).normalize();
      const dash = k.stale ? Math.max(4, Math.round((flat + 1) * 4)) : 0, rad = thick * k.vis * (k.stale ? .85 : 1);
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG, m = 1 - u;
        pt.set(0, 0, 0).addScaledVector(P0, m * m * m).addScaledVector(Q1, 3 * m * m * u).addScaledVector(Q2, 3 * m * u * u).addScaledVector(P3, u * u * u);
        T.set(0, 0, 0).addScaledVector(P0, -m * m).addScaledVector(Q1, m * m - 2 * m * u).addScaledVector(Q2, 2 * m * u - u * u).addScaledVector(P3, u * u).normalize();
        N.crossVectors(T, side);
        for (let r = 0; r < RAD; r++) {
          const q = r / RAD * Math.PI * 2, c = Math.cos(q) * rad, d = Math.sin(q) * rad, o = l * per + s * RAD + r;
          lp[o * 3] = pt.x + side.x * c + N.x * d; lp[o * 3 + 1] = pt.y + side.y * c + N.y * d; lp[o * 3 + 2] = pt.z + side.z * c + N.z * d;
          lu[o] = u; ld[o] = dash;
        }
      }
    }
    for (const a of ['position', 'aU', 'aDash']) lg.attributes[a].needsUpdate = true;
    tips.instanceMatrix.needsUpdate = true;
    return busy;
  }

  /* ---- pointer names, as real text over the canvas ---- */
  const tags = new Map;
  function setTags(list, dur) {
    const seen = new Set;
    for (const t of list) {
      seen.add(t.name);
      let k = tags.get(t.name);
      if (!k) {
        const el = document.createElement('div');
        el.textContent = t.name;
        el.style.opacity = 0;
        tagBox.append(el);
        k = { el, p: V(), p0: V(), fresh: true, stem: 9 };
        tags.set(t.name, k);
      }
      k.el.className = `tag mono ${t.side} ${LANE[t.lane]}`;
      k.wide = k.el.offsetWidth;
      if (!k.on) k.fresh = true;
      Object.assign(k, t, { on: true, t0: clock, dur: k.fresh ? 0 : dur });
      k.p0.copy(k.p);
    }
    tags.forEach((k, name) => { if (!seen.has(name) && k.on) { k.on = false; k.el.style.opacity = 0; } });
  }
  function drawTags(dt) {
    const placed = [];
    let busy = false;
    [...tags.values()].filter(k => k.on && blocks[k.id]).sort((a, b) => a.tier - b.tier).forEach(k => {
      const b = blocks[k.id], t = k.dur ? clamp((clock - k.t0) / k.dur) : 1;
      pt.copy(b.g.position);
      if (k.side === 'up') { pt.y += b.h + .5 * (1 - over); pt.z -= .4 * over; } else pt.z += .4;
      k.p.copy(k.p0).lerp(pt, k.fresh ? 1 : ease(t));
      if (t < 1) busy = true;
      const [x, y] = project(k.p), half = k.wide / 2 + 2, cx = clamp(x, half + 2, Math.max(half + 2, w - half - 2));
      let lift = 0;
      const box = l => k.side === 'up' ? y - 9 - l - 21 : y + 9 + l;
      while (placed.some(q => q.side === k.side && Math.abs(q.x - cx) < q.half + half && Math.abs(q.y - box(lift)) < 23) && lift < 120) lift += 4;
      placed.push({ side: k.side, x: cx, half, y: box(lift) });
      k.el.style.zIndex = 20 - placed.length;                       // a nearer tag hides the stem of one stacked past it
      const want = 9 + lift;
      k.stem = k.fresh || calm.matches ? want : k.stem + (want - k.stem) * (1 - Math.exp(-dt * 14));
      if (Math.abs(want - k.stem) > .5) busy = true;
      k.el.style.setProperty('--stem', k.stem.toFixed(1) + 'px');
      k.el.style.transform = `translate(${(cx - k.wide / 2).toFixed(1)}px,${(k.side === 'up' ? y - k.stem - 21 : y + k.stem).toFixed(1)}px)`;
      if (k.fresh) { k.el.style.opacity = 1; k.fresh = false; }
    });
    return busy;
  }

  /* ---- camera: orthographic, so equal floor always looks equal ---- */
  const turn = v => {
    const sa = Math.sin(v.az), ca = Math.cos(v.az), se = Math.sin(v.el), ce = Math.cos(v.el);
    R.set(ca, 0, -sa); U.set(-sa * se, ce, -ca * se); C.set(sa * ce, se, ca * ce);
  };
  const inset = () => h < 340 ? [12, 12, 40 + 22 * over, 30] : [26, 26, 62, 44];           // left, right, top, bottom
  const project = p => {
    const [l, r, t, b] = inset();
    return [(p.dot(R) - view.a) * view.z + (w + l - r) / 2, (h + t - b) / 2 - (p.dot(U) - view.b) * view.z];
  };
  const bounds = pts => {
    const q = [Infinity, -Infinity, Infinity, -Infinity];
    for (const p of pts) { const a = p.dot(R), b = p.dot(U); q[0] = Math.min(q[0], a); q[1] = Math.max(q[1], a); q[2] = Math.min(q[2], b); q[3] = Math.max(q[3], b); }
    return q;
  };
  const corners = (c, high, low) => [[0, 0], [c.n, 0], [0, ROW], [c.n, ROW]].flatMap(([x, z]) => [V(c.lo + x, -c.drop * DROP + (z ? 0 : high), c.level * ROW + z), V(c.lo + x, -c.drop * DROP - low, c.level * ROW + z)]);
  function aim() {
    turn(goal);
    const [l, r, t, b] = inset(), iw = w - l - r, ih = h - t - b, A = bounds(whole);
    const all = Math.min(iw / (A[1] - A[0]), ih / (A[3] - A[2]), 62), near = clamp(Math.min(w, h * 1.6) / 15, 29, 54);
    goal.z = all; goal.a = (A[0] + A[1]) / 2;
    const mid = (A[2] + A[3]) / 2;
    if (all < near * .85 && idx > 0 && idx < tr.steps.length - 1 && focus.length) {   // too small to read: follow the running call
      const F = bounds(focus), keep = (c, lo, hi, half) => hi - lo >= half * 2 ? (lo + hi) / 2 : clamp(c, hi - half, lo + half);
      goal.z = clamp(Math.min(iw / (F[1] - F[0]), ih / (F[3] - F[2])), all, near);
      const within = (c, lo, hi, half) => hi - lo <= half * 2 ? (lo + hi) / 2 : clamp(c, lo + half, hi - half), hw = iw / 2 / goal.z, hh = ih / 2 / goal.z;
      goal.a = keep(within(view.a, A[0], A[1], hw), F[0], F[1], hw);
      goal.b = keep(within(view.b, A[2], A[3], hh), F[2], F[3], hh);
    } else goal.b = mid;
    turn(view);
  }
  function drawCamera(dt) {
    if (!manual) aim();
    const f = jump || calm.matches ? 1 : 1 - Math.exp(-dt * 5);
    let off = 0;
    const go = (k, scale) => { const d = goal[k] - view[k]; view[k] = Math.abs(d * scale) < .0015 ? goal[k] : view[k] + d * f; off = Math.max(off, Math.abs((goal[k] - view[k]) * scale)); };
    go('az', 1); go('el', 1);
    if (!manual) { go('a', .2); go('b', .2); go('z', .1); }
    jump = false;
    turn(view);
    const [l, r, t, b] = inset(), a = view.a - (l - r) / 2 / view.z, v = view.b + (t - b) / 2 / view.z;
    pt.set(0, 0, 0).addScaledVector(R, a).addScaledVector(U, v);
    cam.up.copy(U);
    cam.position.copy(pt).addScaledVector(C, 100);
    cam.lookAt(pt);
    cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.zoom = view.z;
    cam.updateProjectionMatrix();
    // the shadow map follows what is on screen, in coarse hops so edges do not crawl
    const s = C.y ? -pt.y / C.y : 0, reach = Math.min(46, Math.hypot(w, h) / view.z / 2 + 8);
    pt.addScaledVector(C, s);
    sun.target.position.set(Math.round(pt.x / 4) * 4, 0, Math.round(pt.z / 4) * 4);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 80);
    const sc = sun.shadow.camera, q = Math.ceil(reach / 6) * 6;
    if (sc.right !== q) { sc.left = sc.bottom = -q; sc.right = sc.top = q; sc.near = 1; sc.far = 190; sc.updateProjectionMatrix(); }
    over = clamp((view.el - .98) / .16);
    blocks.forEach(k => { k.lid.material.opacity = over; k.lid.visible = over > .02; });
    return off > .0015;
  }

  /* ---- drag to turn, wheel or pinch to zoom, right-drag or two fingers to move ---- */
  const fingers = new Map;
  const free = () => {                                // hold the point under the middle of the view while turning
    if (!manual) { manual = true; Object.assign(goal, { a: view.a, b: view.b, z: view.z, az: view.az, el: view.el }); onManual(true); }
  };
  let onManual = () => {};
  const orbit = (dx, dy) => {
    const y = -(tr ? Math.max(...tr.calls.map(c => c.drop)) : 0) * DROP / 2, s = (y - U.y * view.b) / Math.max(.05, C.y);
    pt.set(0, 0, 0).addScaledVector(R, view.a).addScaledVector(U, view.b).addScaledVector(C, s);
    view.az = goal.az = clamp(view.az - dx * .006, -1.35, 1.35);
    view.el = goal.el = clamp(view.el + dy * .006, .25, 1.55);
    turn(view);
    if (manual) { view.a = pt.dot(R); view.b = pt.dot(U); }
    top = view.el > 1.4; turned = true;
    onTop(top); onManual(true);
  };
  let onTop = () => {};
  const zoomAt = (x, y, k) => {
    free();
    const [l, r, t, b] = inset(), ox = x - (w + l - r) / 2, oy = y - (h + t - b) / 2, z = clamp(view.z * k, 6, 160);
    view.a += ox / view.z - ox / z; view.b -= oy / view.z - oy / z; view.z = z;
  };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.offsetX, e.offsetY]); });
  canvas.addEventListener('pointermove', e => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const now = [e.offsetX, e.offsetY], dx = now[0] - was[0], dy = now[1] - was[1];
    if (fingers.size > 1) {
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(was[0] - other[0], was[1] - other[1]), d1 = Math.hypot(now[0] - other[0], now[1] - other[1]);
      zoomAt((now[0] + other[0]) / 2, (now[1] + other[1]) / 2, d0 > 5 ? d1 / d0 : 1);
      view.a -= dx / 2 / view.z; view.b += dy / 2 / view.z;
    } else if (e.buttons & 2 || e.shiftKey) { free(); view.a -= dx / view.z; view.b += dy / view.z; }
    else orbit(dx, dy);
    fingers.set(e.pointerId, now);
    wake();
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => fingers.delete(e.pointerId));
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    if (!e.ctrlKey && document.documentElement.scrollHeight > innerHeight + 2) return;   // let a scrolling page scroll
    e.preventDefault();
    zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)));
    wake();
  }, { passive: false });

  /* ---- build one run ---- */
  function setTrace(next, quick) {
    tr = next;
    slabs.forEach(s => { terrain.remove(s.g); s.g.traverse(o => o.material?.dispose()); });
    const first = !slabs.length;
    slabs = tr.calls.filter(c => c.level !== null).map(c => {
      const g = new THREE.Group(), base = floorOf(c.drop), dim = base.clone().lerp(sea, .62);
      const body = new THREE.Mesh(slabGeo(c.n), sink(new THREE.MeshLambertMaterial({ color: dim })));
      body.receiveShadow = true;
      const ring = new THREE.Mesh(ringGeo(c.n), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
      ring.position.y = .034; ring.renderOrder = 2;
      g.add(body, ring);
      const tiles = c.zones.map(([lane, lo, n, row]) => {
        const m = new THREE.Mesh(tileGeo(n), new THREE.MeshLambertMaterial({ color: base.clone().lerp(TILE[lane], .72), transparent: true, opacity: 0, depthWrite: false }));
        m.receiveShadow = true; m.renderOrder = 1;
        m.position.set(lo + n / 2 - c.lo - c.n / 2, .02, (row ? FRONT : BACK) - ROW / 2);
        g.add(m);
        return m;
      });
      const y = -c.drop * DROP;
      g.position.set(c.lo + c.n / 2, y, c.level * ROW + ROW / 2);
      terrain.add(g);
      return { c, g, body, ring, tiles, base, dim, y, t0: clock + c.level * .035, rise: quick || first || calm.matches || !c.level ? 0 : .5 };
    });
    const all = tr.calls.filter(c => c.level !== null);
    whole = all.flatMap(c => corners(c, c.level ? .4 : 1.9, 1));
    drawChart(all);
    const now = tr.values.join();
    if (now !== key) {
      key = now;
      blocks.forEach(b => { live.remove(b.g); b.g.traverse(o => { if (o.isMesh) { o.material.dispose(); if (o === b.body) o.geometry.dispose(); } }); });
      const lo = Math.min(...tr.values), hi = Math.max(...tr.values);
      blocks = tr.values.map((v, id) => {
        const tall = hi === lo ? .9 : .5 + .85 * (v - lo) / (hi - lo), g = new THREE.Group();
        const body = new THREE.Mesh(cutBox(.74, tall, .74, .05), new THREE.MeshLambertMaterial({ color: HUE[0] }));
        body.castShadow = body.receiveShadow = true;
        const ink = () => new THREE.MeshBasicMaterial({ map: numberTex(v), transparent: true, depthWrite: false });
        const face = new THREE.Mesh(faceGeo, ink()), lid = new THREE.Mesh(lidGeo, ink());
        face.position.set(0, tall - .26, .374);
        lid.position.y = tall + .004;
        g.add(body, face, lid);
        live.add(g);
        const [level, drop, row, slot] = tr.steps[0].at[id];
        g.position.set(slot + .5, -drop * DROP, level * ROW + (row ? FRONT : BACK));
        return { g, body, lid, h: tall, p0: V(), p1: V(), c0: HUE[0].clone(), c1: HUE[0], hop: 0, t0: 0, dur: 0 };
      });
      links.forEach(k => { k.to = -1; k.vis = k.v0 = 0; k.moved = false; k.dur = 0; });
      tags.forEach(k => { k.on = false; k.el.style.opacity = 0; });
    }
    if (first) jump = true;
  }

  function show(i, dur) {
    const st = tr.steps[i], moving = [];
    idx = i;
    if (calm.matches) dur = 0;
    st.at.forEach(([level, drop, row, slot, lane], id) => {
      const b = blocks[id];
      b.p0.copy(b.g.position); b.c0.copy(b.body.material.color); b.c1 = HUE[lane];
      b.p1.set(slot + .5, -drop * DROP, level * ROW + (row ? FRONT : BACK));
      const far = b.p0.distanceTo(b.p1);
      b.hop = far > .02 ? .3 + Math.min(.9, far * .11) : 0;
      b.t0 = clock; b.dur = dur;
      if (b.hop) moving.push(b);
    });
    moving.sort((a, b) => a.p1.x - b.p1.x).forEach((b, k, m) => { b.t0 += dur * .6 * k / m.length; });      // a list walks, head first
    st.next.forEach((to, id) => {
      const k = links[id];
      k.moved = k.to !== to;
      if (k.moved) { if (k.vis < .05) k.end.copy(blocks[id].g.position).y += blocks[id].h; k.e0.copy(k.end); }
      k.to = to; k.v0 = k.vis; k.t0 = clock; k.dur = dur;
      k.stale = st.stale.includes(id);
    });
    setTags(st.tags, dur);
    const c = tr.calls[st.call], returned = i === c.end - 1 && c.parent && c.parent.level !== null;
    focus = returned ? blocks.filter((b, id) => st.at[id][0] === c.parent.level && st.at[id][3] >= c.lo && st.at[id][3] < c.lo + c.n).flatMap(b => [V(b.p1.x - .6, b.p1.y - .4, b.p1.z + .9), V(b.p1.x + .6, b.p1.y - .4, b.p1.z + .9), V(b.p1.x, b.p1.y + 2, b.p1.z - .4)])
      : c.level !== null ? corners(c, 2, .9) : slabs.filter(s => s.c.level === st.level).flatMap(s => corners(s.c, 2, .9));
  }

  function update(dt) {
    if (!tr || !w || !h) return false;
    clock += dt;
    let busy = false;
    const st = tr.steps[idx], quickly = 1 - Math.exp(-dt * 11);
    for (const s of slabs) {
      const { c } = s, lit = idx >= c.start, held = lit && idx < c.end, t = s.rise ? clamp((clock - s.t0) / s.rise) : 1;
      if (t < 1) busy = true;
      s.g.position.y = s.y - 2.4 * ((1 - t) ** 3);
      const near = (m, color) => { m.color.lerp(color, calm.matches ? 1 : quickly); if (Math.abs(m.color.g - color.g) > .002) busy = true; };
      const fade = (m, o) => { m.opacity += (o - m.opacity) * (calm.matches ? 1 : quickly); if (Math.abs(o - m.opacity) > .004) busy = true; };
      near(s.body.material, lit ? s.base : s.dim);
      fade(s.ring.material, st.call === c.id ? 1 : held && tr.kind !== 'bottom' ? .38 : 0);
      s.tiles.forEach(m => fade(m.material, held && idx >= c.zoneStart ? 1 : 0));
    }
    for (const b of blocks) {
      const t = b.dur ? clamp((clock - b.t0) / b.dur) : 1, e = ease(t);
      if (t < 1) busy = true;
      b.g.position.lerpVectors(b.p0, b.p1, e).y += b.hop * 4 * e * (1 - e);
      b.body.material.color.lerpColors(b.c0, b.c1, e);
    }
    if (drawCamera(dt)) busy = true;
    if (drawLinks()) busy = true;
    if (drawTags(dt)) busy = true;
    gl.render(world, cam);
    return busy;
  }

  new ResizeObserver(() => {
    w = stage.clientWidth; h = stage.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    home.az = -clamp(.36 - (w / h - 1.7) * .2, .18, .36);
    if (!turned && !manual && !top) goal.az = home.az;
    jump = true;
    wake();
  }).observe(stage);

  return {
    setTrace, show, update,
    listen(m, t) { onManual = m; onTop = t; },
    reset() { manual = turned = top = false; Object.assign(goal, home); onManual(false); onTop(false); wake(); },
    flip() { top = !top; manual = turned = false; Object.assign(goal, top ? above : home); onManual(false); onTop(top); wake(); }
  };
}
