/* How the scene looks: frosted acrylic in a bright photo studio.
   The colours, the light and the shader code for the materials are here; scene.js builds and moves things.
   The cube on the main page, in home.js, has the same light and shadows.
   Every surface is computed, so there are no texture files. */

/* What a block can be. Each has a colour in the palettes below, and page.css has a class with its name. */
const IN = 0, LESS = 1, EQUAL = 2, GREATER = 3, DONE = 4;
const LANE = ['in', 'less', 'equal', 'greater', 'done'];

/* DAY and NIGHT are the same objects under the viewer's light or dark theme. */
const DAY = {
  rim: '#e9edf5', middle: '#fbfcff', shade: '#b9c2dd',               // the backdrop, and the tint a shadow gives it
  //      in         less       equal      greater    done
  block: ['#e3ebf8', '#1f5cf6', '#df0f5c', '#ffab1f', '#ffffff'],
  ink: ['#1a1f3d', '#ffffff', '#ffffff', '#3a2100', '#1a1f3d'],
  part: [null, '#c9d9ff', '#ffcfdd', '#ffe8bd'],                     // the trays a split sorts into
  edge: ['#7fd9e8', '#7cbcf6', '#86a0fb', '#9a8df8', '#b083ee', '#c27fe0'],   // the edge of a sheet, by depth
  face: '#fdfdff', ring: '#2b3a7a', link: '#232a52',                 // top of a sheet, outline of the running call, next pointers
  fence: ['#1f5cf6', .14],                                           // a clear pane across the sheets, and how strong its fill is
  behind: '#f1f3f9',                                                 // what plain blocks show in place of the real view through them
  glow: 1, trayRim: 0,                                               // how much blocks and tray outlines shine
  foot: [.8, .85, .30, 4], stain: true,                              // under a block: contact shade, light through it, glow around it, reach
  from: [-.5, 1, -.42], lamp: .34, dim: .62,                         // the lamp: where it is, how wide, how dark its shadows are
  sky: ['#ffffff', '#dfe6f6', .60], sun: ['#fffaf2', .56], shine: [.35, 1],   // fill light, lamp light, reflections on sheets and blocks
  dome: ['#e8eefb', '#b9c4dd'], panels: [[5, 14, 8, [-6, 12, -8]], [3, 3, 10, [10, 5, 6]]]   // the studio those reflections come from
};
const NIGHT = {
  ...DAY,
  rim: '#12141d', middle: '#232738', shade: '#4c5170',
  block: ['#343d5e', '#1f5cf6', '#df0f5c', '#ffab1f', '#e9eefb'],
  ink: ['#ffffff', '#ffffff', '#ffffff', '#3a2100', '#1a1f3d'],
  part: [null, '#22346b', '#4c2039', '#3b301c'],
  face: '#2b3044', ring: '#eef1ff', link: '#f3f5ff', fence: ['#8fb0ff', .16], behind: '#3a435c',
  glow: 3.6, trayRim: 2.6,
  foot: [.45, .38, .26, 4], stain: false,                            // after dark the colour is added as light instead of printed as a stain
  sky: ['#cfd8f2', '#6a7396', .52], sun: ['#fffaf2', .50], shine: [.3, .8]
};

/* Sizes, in list slots. DROP is how much lower the next sheet down is. */
const DROP = .7, SHEET = { thick: .17, corner: .34, edge: .05 }, BLOCK = { wide: .74, low: .5, high: 1.3, corner: .2, edge: .09 };

/* Soft shadows that sharpen where things touch, like the ones under a big studio lamp. */
const SOFT = `
uniform vec3 uLR, uLU, uLL; uniform vec4 uPen;       // the light's own axes; penumbra, search width, depth per width, darkness
#ifdef texture2DLodEXT
#define depthAt(p) unpackRGBAToDepth(texture2DLodEXT(map, p, 0.))
#else
#define depthAt(p) unpackRGBAToDepth(texture2D(map, p))
#endif
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec2 vogel(float i, float n, float a){ float t = i * 2.39996323 + a; return sqrt((i + .5) / n) * vec2(cos(t), sin(t)); }
float softShadow(sampler2D map, vec4 c, vec3 N){
  c.xyz /= c.w;
  if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return 1.;
  float face = dot(N, uLL);
  vec2 tilt = clamp(vec2(dot(N, uLR), dot(N, uLU)) / max(face, .2), -2.5, 2.5) * uPen.z;
  float a = ign(gl_FragCoord.xy) * 6.2831853, z = 0., n = 0.;
  for (int i = 0; i < SEEK; i++) { vec2 o = vogel(float(i), float(SEEK), a) * uPen.y; float d = depthAt(c.xy + o); if (d < c.z + dot(o, tilt) - .0006) { z += d; n += 1.; } }
  if (n < .5) return 1.;
  float w = clamp((c.z - z / n) * uPen.x, .0007, uPen.y), s = 0.;
  for (int i = 0; i < TAPS; i++) { vec2 o = vogel(float(i), float(TAPS), a + 1.7) * w; s += step(c.z + dot(o, tilt) - .0006 - w * .02, depthAt(c.xy + o)); }
  return s / float(TAPS);
}
`;
// Puts those shadows in one of three.js's own shaders. normal is the surface's in the world, seek and taps are how many samples to take.
// It replaces lines inside three.js r159, so check it again when three.js is updated.
const soften = (text, normal, seek, taps) => text
  .replace('#include <shadowmap_pars_fragment>', `#define SEEK ${seek}\n#define TAPS ${taps}\n` + THREE.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', SOFT + 'float getShadow('))
  .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \][^;]*?\) : 1\.0;/, `mix(1., softShadow(directionalShadowMap[ i ], vDirectionalShadowCoord[ i ], ${normal}), uPen.w) : 1.0;`));

/* Whether a computer with no graphics chip draws all this with its processor, as on many remote desktops. Such a view has to be simpler. */
function noChip(gl) {
  const raw = gl.getContext(), chip = raw.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|basic render|software/i.test(raw.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : raw.RENDERER));
}

/* The studio that the surfaces reflect: a dome with its lamps, baked into a texture. */
function bakeStudio(gl, look) {
  const hex = c => new THREE.Color(c), studio = new THREE.Scene(), ball = new THREE.SphereGeometry(40, 32, 16), at = ball.attributes.position, up = hex(look.dome[0]), down = hex(look.dome[1]), shade = [];
  for (let i = 0; i < at.count; i++) shade.push(...up.clone().lerp(down, Math.min(1, Math.max(0, .5 - at.getY(i) / 40))).toArray());
  ball.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  studio.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [power, wide, tall, place] of look.panels) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), new THREE.MeshBasicMaterial({ color: hex('#fff').multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...place); m.lookAt(0, 0, 0);
    studio.add(m);
  }
  const bake = new THREE.PMREMGenerator(gl), { texture } = bake.fromScene(studio, .02);
  bake.dispose();
  return texture;
}

/* A material is a function that fills in a Surf: colour, own light, normal, colour of light passing through, and how rough,
   shaded, clear and solid it is. vP is the point on the object and vO its smooth normal. */

/* The sheet a call stands on, uN wide and uD deep. It is a faint outline until its call runs, then fills in from left to right. */
const sheetSkin = `
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float tray(vec4 r, vec2 p){ vec2 lo = max(r.xz, vec2(.07, .1)) + .07, hi = min(r.yw, vec2(uN - .07, uD - .1)) - .07; return box(p - (lo + hi) * .5, (hi - lo) * .5, .17); }
void surf(inout Surf s){
  vec2 p = vP.xz + vec2(uN, uD) * .5;
  float up = smoothstep(.55, .98, normalize(vO).y), d = box(vP.xz, vec2(uN * .5 - .07, uD * .5 - .1), .34), px = fwidth(p.x) + fwidth(p.y);
  float full = smoothstep(0., .3, uLit * 1.3 - p.x / uN);
  vec3 top = mix(uFace, uBase, .05 + .26 * smoothstep(-.8, 0., d));
  for (int i = 0; i < TRAYS; i++) {
    float t = tray(uZ[i], p);
    top = mix(top, uZc[i] * (1. - .10 * smoothstep(-.10, 0., t)), smoothstep(px * .5, -px * .5, t) * uZone);
    s.glow += uZc[i] * smoothstep(px * .9, 0., abs(t + .012) - .010) * uZone * uRim * up;
  }
  s.col = mix(mix(uBase, top, up), uRing, smoothstep(px, 0., abs(d + .06) - .021) * up * uAct);
  s.glow += uBase * (1. - up) * .34 * full;
  s.solid = mix(mix(.40, .13, up) + .6 * smoothstep(px, 0., abs(d) - .010) * up, 1., full);
  s.rough = mix(.12, .42, up);
  if (uLevel > .5) s.ao = mix(1., mix(.90, 1., smoothstep(0., .9, p.y)), up);
}`;

/* A list node. Light gathers along its polished edges and pools at its foot, the way it does in cast acrylic. */
const blockSkin = `
void surf(inout Surf s){
  vec3 o = normalize(vO), a = abs(o), c = vec3(vP.x / uHalf.x, vP.y / uH * 2. - 1., vP.z / uHalf.y);
  float edge = 1. - smoothstep(.80, .995, max(a.x, max(a.y, a.z))), low = smoothstep(.33, .80, uH - vP.y);
  float hue = smoothstep(.08, .4, max(uBase.r, max(uBase.g, uBase.b)) - min(uBase.r, min(uBase.g, uBase.b))), foot = low * hue;
  s.n = normalize(o + c * .12);
  s.tint = mix(uBase, vec3(1.), .10 * foot);
  s.col = uBase * mix(.9, .86, hue);
  s.glow = uBase * mix(.10, .16 + .16 * low, hue) * uGlow + mix(uBase, vec3(1.), .55) * foot * .32 + mix(uBase, vec3(1.), .42) * edge * .32;
  s.rough = mix(.36, .08, edge);
  s.clear = mix(.70, .62 + .16 * low, hue);
}`;
