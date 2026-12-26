// The soft desert dunes behind the homepage hero: long curving ridges with the sun low behind them, drifting slowly.
// The dunes rise under the cursor, and the view and the light shift a little to follow it.
// Decoration only: they are hidden from screen readers, never take a click, and hold still for reduced motion.
// To make them lighter or stronger, change --dunes in index2.css.
import { clamp } from './hero/util';

export interface Dunes { play(): void; pause(): void }

const COLS = 255, ROWS = 255; // the most points a simple grid can have
const NEAR = 1, DEPTH = 4.2, HORIZON = .1, CAMERA = 1.08;

const SAND = `
precision highp float;
uniform float time;
uniform vec3 mouse; // where the cursor touches the sand, and how much it counts
// One dune in profile: a short climb to a soft crest, then a long slope away
float ridge(float a) {
  a *= 6.2832;
  return exp(1.5 * (sin(a + .62 * sin(a)) - 1.));
}
float sand(vec2 p) {
  float bend = .2 * sin(p.x * .95 - p.y * .4 + time * .05) + .05 * sin(p.x * 1.9 + p.y * .9 - time * .07);
  float big = ridge(p.y * .62 - p.x * .1 + bend - time * .018) * (.7 + .3 * sin(p.x * 1.2 + p.y * .8 + time * .05));
  float small = ridge(p.y * .9 + p.x * .2 - bend * .9 + time * .012 + .4) * (.5 + .5 * sin(p.x * .9 - p.y * 1.3 + time * .06));
  vec2 near = (p - mouse.xy) / (p.y * vec2(.36, .3));
  return (.25 * big + .075 * small) * (1. + mouse.z * exp(-dot(near, near)));
}`;
const VERTEX = `${SAND}
attribute vec2 at; // across -1 to 1, near to far 0 to 1
uniform float wide;
uniform vec2 view; // the camera's shift, across and up
varying vec2 spot;
varying float far;
void main() {
  float z = ${NEAR.toFixed(1)} + ${DEPTH.toFixed(1)} * pow(at.y, 1.4);
  spot = vec2(at.x * 1.2 * wide * z + view.x, z);
  far = at.y;
  float down = ${HORIZON} + (${CAMERA} + view.y - sand(spot) * 1.9) / z; // share of the hero's height, from the top
  gl_Position = vec4(at.x, 1. - 2. * down, at.y * 2. - 1., 1.);
}`;
const FRAGMENT = `${SAND}
uniform vec2 size;
uniform vec3 tint, sun;
uniform float strength;
varying vec2 spot;
varying float far;
void main() {
  float e = .008 * spot.y;
  vec2 slope = vec2(sand(spot + vec2(e, 0.)) - sand(spot - vec2(e, 0.)), sand(spot + vec2(0., e)) - sand(spot - vec2(0., e))) / (2. * e);
  float light = dot(normalize(vec3(-slope.x, .5, -slope.y)), normalize(sun));
  float shade = 1. - smoothstep(-.5, .85, light);
  vec2 q = gl_FragCoord.xy / size;
  // white at the far edge, the bottom and the left, so they build up towards the right
  float fade = (1. - smoothstep(.5, 1., far)) * smoothstep(.02, .3, q.y) * smoothstep(0., .95, q.x);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; // stops faint shading from banding
  gl_FragColor = vec4(mix(vec3(1.), tint, shade * strength * fade) + grain / 255., 1.);
}`;

export function initDunes(hero: HTMLElement): Dunes {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, powerPreference: 'low-power' });
  const program = gl && build(gl);
  if (!gl || !program) return { play() {}, pause() {} }; // the hero is simply white
  canvas.className = 'dunes';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const to = {
    time: uniform('time'), mouse: uniform('mouse'), wide: uniform('wide'), view: uniform('view'), size: uniform('size'),
    tint: uniform('tint'), sun: uniform('sun'), strength: uniform('strength'),
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, over: false };
  const touch = { x: 0, z: 2, lift: 0 }; // where the cursor's effect is on the sand; it trails behind the cursor
  let frame = 0, last = 0, seen = 0, time = 9, inView = true, paused = false, stopped = false;
  let w = 0, h = 0, wide = 1, turn = 0, tip = 0, awake = false, slow = 0, quality = 1;

  const move = (dt: number) => {
    const box = canvas.getBoundingClientRect();
    const across = (pointer.x - box.left) / w * 2 - 1, down = (pointer.y - box.top) / h;
    const over = pointer.over && down > 0 && down < 1;
    const ease = (rate: number) => 1 - Math.exp(-rate * dt);
    turn += ((over ? clamp(across, -1, 1) : 0) - turn) * ease(2.2);
    tip += ((over ? down - .5 : 0) - tip) * ease(2.2);
    if (over) {
      const z = clamp((CAMERA - .25) / Math.max(.05, down - HORIZON), NEAR, NEAR + DEPTH), x = across * 1.2 * wide * z;
      const follow = touch.lift < .02 ? 1 : ease(4); // start under the cursor, then trail it
      touch.x += (x - touch.x) * follow;
      touch.z += (z - touch.z) * follow;
    }
    touch.lift += ((over ? .55 : 0) - touch.lift) * ease(over ? 2.6 : 1.6);
    awake = over || touch.lift > .01;
  };
  const draw = () => {
    gl.uniform1f(to.time, time);
    gl.uniform3f(to.mouse, touch.x, touch.z, touch.lift);
    gl.uniform2f(to.view, turn * .1, -tip * .07);
    gl.uniform3f(to.sun, -.62 + turn * .22, .5, .5);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, COLS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
  };
  const tick = (at: number) => {
    frame = requestAnimationFrame(tick);
    // On a computer that can't keep up, draw it smaller, and then leave it still
    slow = at - seen > 45 && at - seen < 1000 ? slow + 1 : Math.max(0, slow - 1);
    seen = at;
    if (slow > 24) {
      slow = 0;
      if (quality === 1) { quality = .6; fit(); }
      else { stopped = true; update(); return; }
    }
    if (at - last < (awake ? 14 : 30)) return; // smooth under the cursor, half that when only drifting
    const dt = Math.min(at - last, 50) / 1000;
    last = at;
    time += dt;
    move(dt);
    draw();
  };
  const update = () => {
    const run = inView && !paused && !calm.matches && !stopped;
    if (run && !frame) frame = requestAnimationFrame(tick);
    else if (!run) { cancelAnimationFrame(frame); frame = 0; slow = 0; }
  };
  const fit = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 1.5) * quality;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wide = clamp(w / 1200, .5, 1.25); // fewer, broader dunes on a phone
    const style = getComputedStyle(canvas);
    gl.uniform1f(to.wide, wide);
    gl.uniform2f(to.size, canvas.width, canvas.height);
    gl.uniform3fv(to.tint, style.color.match(/\d+/g)!.slice(0, 3).map(n => +n / 255));
    gl.uniform1f(to.strength, parseFloat(style.getPropertyValue('--dunes')));
    draw();
  };

  const watcher = new ResizeObserver(fit);
  watcher.observe(canvas);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }).observe(canvas);
  calm.addEventListener('change', update);
  addEventListener('pointermove', e => { pointer.over = e.pointerType !== 'touch'; pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.over = false; });
  canvas.addEventListener('webglcontextlost', () => { stopped = true; update(); watcher.disconnect(); canvas.remove(); });

  return {
    play() { paused = false; update(); },
    pause() { paused = true; update(); },
  };
}

// Compiles the shaders and lays out a flat grid for them to raise into dunes. Returns nothing if the browser can't.
function build(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const points: number[] = [], faces: number[] = [];
  for (let r = 0; r <= ROWS; r++) {
    for (let c = 0; c <= COLS; c++) {
      points.push((c / COLS) * 2 - 1, r / ROWS);
      if (r === ROWS || c === COLS) continue;
      const i = r * (COLS + 1) + c, up = i + COLS + 1;
      faces.push(i, i + 1, up, up, i + 1, up + 1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(1, 1, 1, 1);
  return program;
}
