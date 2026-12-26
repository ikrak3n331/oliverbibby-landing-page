// The soft 3D shapes behind the homepage hero: rounded forms that swell, drift and melt into each other,
// lean with the cursor and ease out of its way.
// Decoration only: they are hidden from screen readers, never take a click, and hold still for reduced motion.
// To make them lighter or stronger, change --shapes in index2.css.
import { clamp } from './hero/util';

export interface Shapes { play(): void; pause(): void }

// Resting place (across, up, towards you), radius, and drift speed. One unit is about the height of the hero.
const FORMS = [
  [.06, .02, -.08, .25, .17],
  [-.2, .22, .1, .115, .23],
  [.31, .27, -.05, .14, .2],
  [-.19, -.21, .06, .145, .21],
  [.27, -.26, .1, .12, .26],
  [.07, .42, .1, .065, .29],
  [.05, -.43, 0, .075, .24],
];
const COUNT = FORMS.length;

const VERTEX = 'attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }';
const FRAGMENT = `
precision highp float;
uniform vec4 forms[${COUNT}]; // centre and radius
uniform vec2 size;
uniform vec3 tint;
uniform float unit, time, strength, left, right; // left and right: how much shows behind the words, and beyond them

// Distance to the surface. Forms that come close melt together, and a slow ripple keeps them from being plain balls.
float field(vec3 p) {
  float d = 9.;
  for (int i = 0; i < ${COUNT}; i++) {
    float ball = length(p - forms[i].xyz) - forms[i].w;
    float melt = max(.15 - abs(d - ball), 0.) / .15;
    d = min(d, ball) - melt * melt * .0375;
  }
  return d + .022 * sin(p.x * 7. + time * .45) * sin(p.y * 6. - time * .35) * sin(p.z * 6. + 1. + time * .3);
}

void main() {
  vec2 q = (gl_FragCoord.xy - size * .5) / unit;
  vec3 light = normalize(vec3(-.55, .7, .55));
  float t = 0., near = 9., at = 0.;
  for (int i = 0; i < 40; i++) {
    float d = field(vec3(q, 1.2 - t));
    if (d < near) { near = d; at = t; }
    if (d < .002 || t > 2.4) break;
    t += d * .92;
  }
  // a soft shadow on the page behind
  float shade = .34 * (1. - smoothstep(-.12, .34, field(vec3(q, -.5) + light * .42)));
  float cover = 1. - smoothstep(.002, .002 + 1.5 / unit, near);
  if (cover > 0.) {
    vec3 p = vec3(q, 1.2 - at);
    vec2 e = vec2(.004, -.004);
    vec3 n = normalize(e.xyy * field(p + e.xyy) + e.yyx * field(p + e.yyx) + e.yxy * field(p + e.yxy) + e.xxx * field(p + e.xxx));
    float dark = 1. - smoothstep(-.6, .92, dot(n, light));
    float crease = 1. - clamp(field(p + n * .16) / .16, 0., 1.);
    shade = mix(shade, dark * .85 + crease * .3, cover);
  }
  vec2 edge = gl_FragCoord.xy / size;
  float fade = smoothstep(.01, .2, edge.y) * mix(left, right, smoothstep(.5, .8, edge.x));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; // stops faint shading from banding
  gl_FragColor = vec4(mix(vec3(1.), tint, shade * strength * fade) + grain / 255., 1.);
}`;

export function initShapes(hero: HTMLElement): Shapes {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, depth: false, antialias: false, powerPreference: 'low-power' });
  const program = gl && build(gl);
  if (!gl || !program) return { play() {}, pause() {} }; // the hero is simply white
  canvas.className = 'shapes';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const to = { forms: uniform('forms'), size: uniform('size'), tint: uniform('tint'), unit: uniform('unit'), time: uniform('time'), strength: uniform('strength'), left: uniform('left'), right: uniform('right') };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const now = new Float32Array(COUNT * 4);
  const push = FORMS.map(() => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 })); // how far the cursor has moved each one
  const mouse = { x: 0, y: 0, over: false };
  let frame = 0, last = 0, seen = 0, time = 20, inView = true, paused = false, stopped = false;
  let w = 0, h = 0, unit = 1, midX = 0, midY = 0, turnX = 0, turnY = 0, awake = false, slow = 0, quality = 1;

  const move = (dt: number) => {
    const box = canvas.getBoundingClientRect();
    const over = mouse.over && mouse.y > box.top && mouse.y < box.bottom;
    const mx = (mouse.x - box.left - w / 2) / unit, my = (h / 2 - (mouse.y - box.top)) / unit;
    const ease = 1 - Math.exp(-2.6 * dt);
    turnY += ((over ? clamp((mouse.x - box.left) / w - .5, -.5, .5) * .9 : 0) - turnY) * ease;
    turnX += ((over ? clamp((mouse.y - box.top) / h - .5, -.5, .5) * .6 : 0) - turnX) * ease;
    const cy = Math.cos(turnY), sy = Math.sin(turnY), cx = Math.cos(turnX), sx = Math.sin(turnX);
    awake = over;
    FORMS.forEach(([bx, by, bz, r, speed], i) => {
      // drift, then turn the whole group towards the cursor
      const a = time * speed + i * 2.1;
      const x = bx + .07 * Math.sin(a), y = by + .06 * Math.cos(a * 1.23 + i), z = bz + .07 * Math.sin(a * .81 + i * 1.7);
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y1 = y * cx - z1 * sx, z2 = z1 * cx + y * sx;
      const p = push[i], px = midX + x1 + p.x, py = midY + y1 + p.y;
      // ease away from the cursor and spring back
      const dx = px - mx, dy = py - my, away = Math.hypot(dx, dy) || 1, reach = r + .16;
      const force = over ? 3.4 * Math.exp(-(away * away) / (2 * reach * reach)) : 0;
      p.vx += (dx / away * force - 13 * p.x - 4.6 * p.vx) * dt;
      p.vy += (dy / away * force - 13 * p.y - 4.6 * p.vy) * dt;
      p.vz += (-force * .5 - 13 * p.z - 4.6 * p.vz) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.vz) > .01) awake = true;
      now.set([px, py, z2 + p.z, r * (1 + .07 * Math.sin(a * 1.4 + i))], i * 4);
    });
  };
  const draw = () => {
    gl.uniform4fv(to.forms, now);
    gl.uniform1f(to.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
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
    const scale = Math.min(devicePixelRatio, 1.25) * quality;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const style = getComputedStyle(canvas), number = (name: string) => parseFloat(style.getPropertyValue(name));
    unit = Math.min(h * .92, w * .8);
    midX = (number('--shapes-x') - .5) * w / unit;
    midY = (.5 - number('--shapes-y')) * h / unit;
    gl.uniform2f(to.size, canvas.width, canvas.height);
    gl.uniform1f(to.unit, unit * scale);
    gl.uniform3fv(to.tint, style.color.match(/\d+/g)!.slice(0, 3).map(n => +n / 255));
    gl.uniform1f(to.strength, number('--shapes'));
    gl.uniform1f(to.left, number('--shapes-left'));
    gl.uniform1f(to.right, number('--shapes-right'));
    move(0);
    draw();
  };

  const watcher = new ResizeObserver(fit);
  watcher.observe(canvas);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }).observe(canvas);
  calm.addEventListener('change', update);
  addEventListener('pointermove', e => { mouse.over = e.pointerType !== 'touch'; mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.over = false; });
  canvas.addEventListener('webglcontextlost', () => { stopped = true; update(); watcher.disconnect(); canvas.remove(); });

  return {
    play() { paused = false; update(); },
    pause() { paused = true; update(); },
  };
}

// Compiles the shaders and covers the canvas with one triangle to paint on. Returns nothing if the browser can't.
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  return program;
}
