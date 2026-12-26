// The soft waves rolling behind the homepage hero: one smooth surface in perspective, lit from the upper left.
// Decoration only: it is hidden from screen readers, never takes a click, and holds still for reduced motion.
// To make it lighter or stronger, change --wave in index2.css.

export interface Wave { play(): void; pause(): void }

const COLS = 180, ROWS = 110;

// Slow swells crossing at different angles. The second bends the first, so no two crests match.
const SWELL = `
precision highp float;
uniform float time;
float swell(vec2 p) {
  p.x += .35 * sin(p.y * .9 + time * .07);
  return .15 * sin(p.x * 1.3 + p.y * 1.5 + time * .15)
       + .1 * sin(p.x * -.7 + p.y * 2.7 + time * .12)
       + .03 * sin(p.x * 2.6 - p.y * 1.4 + time * .18);
}`;
const VERTEX = `${SWELL}
attribute vec2 at; // across -1 to 1, near to far 0 to 1
uniform float wide;
varying vec2 spot;
varying float far;
void main() {
  float z = 1. + 3.6 * pow(at.y, 1.3);
  spot = vec2(at.x * 1.2 * wide * z, z);
  far = at.y;
  float down = .1 + (1.05 - swell(spot) * 1.9) / z; // share of the hero's height, from the top
  gl_Position = vec4(at.x, 1. - 2. * down, at.y * 2. - 1., 1.);
}`;
const FRAGMENT = `${SWELL}
uniform vec2 size;
uniform vec3 tint;
uniform float strength, left, right; // left and right: how much shows behind the words, and beyond them
varying vec2 spot;
varying float far;
void main() {
  float h = swell(spot);
  vec2 slope = vec2(swell(spot + vec2(.01, 0.)) - h, swell(spot + vec2(0., .01)) - h) / .01;
  float light = dot(normalize(vec3(-slope.x, .42, -slope.y)), normalize(vec3(-.62, .62, -.48)));
  float shade = 1. - smoothstep(-.25, 1., light);
  vec2 q = gl_FragCoord.xy / size;
  float fade = (1. - smoothstep(.55, 1., far)) * smoothstep(.02, .34, q.y) * mix(left, right, smoothstep(.42, .82, q.x));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; // stops faint shading from banding
  gl_FragColor = vec4(mix(vec3(1.), tint, shade * strength * fade) + grain / 255., 1.);
}`;

export function initWave(hero: HTMLElement): Wave {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, powerPreference: 'low-power' });
  const program = gl && build(gl);
  if (!gl || !program) return { play() {}, pause() {} }; // the hero is simply white
  canvas.className = 'wave';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const at = { time: uniform('time'), wide: uniform('wide'), size: uniform('size'), tint: uniform('tint'), strength: uniform('strength'), left: uniform('left'), right: uniform('right') };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, time = 9, inView = true, paused = false, lost = false;

  const draw = () => {
    gl.uniform1f(at.time, time);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, COLS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 30) return; // about 30 frames a second is plenty at this speed
    time += Math.min(now - last, 100) / 1000;
    last = now;
    draw();
  };
  const update = () => {
    const run = inView && !paused && !calm.matches && !lost;
    if (run && !frame) frame = requestAnimationFrame(tick);
    else if (!run) { cancelAnimationFrame(frame); frame = 0; }
  };

  const fit = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio, 1.5), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const style = getComputedStyle(canvas), number = (name: string) => parseFloat(style.getPropertyValue(name));
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform1f(at.wide, Math.min(1, Math.max(w, 560) / 1200)); // fewer, broader waves on a phone
    gl.uniform3fv(at.tint, style.color.match(/\d+/g)!.slice(0, 3).map(n => +n / 255));
    gl.uniform1f(at.strength, number('--wave'));
    gl.uniform1f(at.left, number('--wave-left'));
    gl.uniform1f(at.right, number('--wave-right'));
    draw();
  });
  fit.observe(canvas);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }).observe(canvas);
  calm.addEventListener('change', update);
  canvas.addEventListener('webglcontextlost', () => { lost = true; update(); fit.disconnect(); canvas.remove(); });

  return {
    play() { paused = false; update(); },
    pause() { paused = true; update(); },
  };
}

// Compiles the shaders and lays out a flat grid for them to bend. Returns nothing if the browser can't.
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
