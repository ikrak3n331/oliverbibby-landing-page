// The three pen drawings under "Architecting systems that scale". As each one comes into view it is
// drawn line by line, and then its blue bleeds in like watercolour.
//
// The page always holds the finished picture. sketches.json holds the route the pen takes over it: one list
// per stroke, as steps of x,y from the point before. The pen uncovers the picture's own ink, so the thick
// and thin of the line are the artist's, and the last frame is the picture itself.
import routes from './sketches.json';
import { clamp } from './hero/util';

const PEN = 8; // on the 960px picture; wide enough to uncover the ink, narrow enough to miss the line beside it
const PACE = { collaboration: 4200, frameworks: 3600, services: 4200 }; // ms to draw
const BLEED = 1500; // ms for the blue
const STAGGER = 450; // ms between pictures that arrive together
type Name = keyof typeof PACE;

const ease = (t: number) => t * t * (3 - 2 * t);

export function initSketches(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pictures = document.querySelectorAll<HTMLImageElement>('.sketch img');
  const seen = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      seen.unobserve(e.target);
      const img = e.target as HTMLImageElement;
      setTimeout(() => draw(img).catch(() => { img.style.opacity = ''; }), i * STAGGER);
    });
  }, { threshold: .5 });
  pictures.forEach(img => {
    img.style.opacity = '0';
    seen.observe(img);
  });
}

async function draw(img: HTMLImageElement): Promise<void> {
  await img.decode();
  const name = img.dataset.sketch as Name;
  // Work at the size it is shown, so the lines are as crisp while being drawn as they are at the end
  const W = Math.min(960, Math.round(img.clientWidth * devicePixelRatio)), H = Math.round(W * .75), scale = W / 960;
  const layer = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
  const canvas = layer(), pen = layer(), ink = layer(), wash = layer();
  const ctx = canvas.getContext('2d')!, line = pen.getContext('2d')!, inkCtx = ink.getContext('2d', { willReadFrequently: true })!, washCtx = wash.getContext('2d')!;
  line.scale(scale, scale);
  Object.assign(line, { lineWidth: Math.max(PEN, 3.5 / scale), lineCap: 'round', lineJoin: 'round' });

  // Part the ink from the blue. Ink darkens every channel alike, and the blue hardly touches the blue channel
  inkCtx.imageSmoothingQuality = 'high';
  inkCtx.drawImage(img, 0, 0, W, H);
  const art = inkCtx.getImageData(0, 0, W, H), inked = inkCtx.createImageData(W, H);
  let left = W, right = 0, top = H, bottom = 0, sumX = 0, sumY = 0, sum = 0;
  for (let i = 0; i < W * H; i++) {
    const r = art.data[i * 4], b = art.data[i * 4 + 2];
    inked.data.set([42, 40, 39, clamp(((255 - b) - .165 * (255 - r)) * 1.42, 0, 255)], i * 4);
    if (b - r > 20 && b > 150) {
      const x = i % W, y = i / W | 0, deep = (b - r) ** 3;
      left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
      sumX += x * deep; sumY += y * deep; sum += deep;
    }
  }
  const finished = layer();
  finished.getContext('2d')!.putImageData(art, 0, 0);
  inkCtx.putImageData(inked, 0, 0);

  // When the blue reaches each spot, 0 to 1: outwards from where it is deepest, with an uneven edge
  const bw = right - left + 1, bh = bottom - top + 1, arrives = new Float32Array(bw * bh);
  const patch = inkCtx.createImageData(bw, bh);
  let furthest = 0;
  for (let i = 0; i < arrives.length; i++) {
    const x = left + i % bw, y = top + (i / bw | 0), from = (y * W + x) * 4;
    patch.data.set(art.data.subarray(from, from + 3), i * 4);
    if (art.data[from + 2] - art.data[from] < 4) { arrives[i] = -1; continue; } // not blue
    const u = x / scale, v = y / scale; // on the 960px picture, so it bleeds the same at every size
    arrives[i] = Math.hypot(x - sumX / sum, y - sumY / sum) / scale * (.7 + .6 * cloud(u / 34, v / 34)) + 14 * cloud(u / 7, v / 7);
    furthest = Math.max(furthest, arrives[i]);
  }

  // Lay the route out in time. Lifting the pen costs a moment, and so does moving to the next line
  const strokes = routes[name].map(steps => {
    const points: [number, number, number][] = []; // x, y, length so far
    let x = 0, y = 0, length = 0;
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i]; y += steps[i + 1];
      if (i) length += Math.hypot(steps[i], steps[i + 1]);
      points.push([x, y, length]);
    }
    return { points, length, begins: 0 };
  });
  let route = 0;
  for (const s of strokes) { s.begins = route; route += s.length + 16; }

  let stroke = 0, done = 0; // the stroke being drawn, and how much of it is down
  const drawTo = (at: number) => {
    for (; stroke < strokes.length; stroke++, done = 0) {
      const { points, length, begins } = strokes[stroke], t = clamp((at - begins) / length, 0, 1);
      if (at < begins) return;
      const to = length * (t + (ease(t) - t) * .5); // a hand slows into and out of a line
      line.beginPath();
      points.forEach(([x, y, l], i) => {
        if (!i) return;
        const [px, py, pl] = points[i - 1];
        if (l < done || pl > to) return;
        const a = clamp((done - pl) / (l - pl || 1), 0, 1), b = clamp((to - pl) / (l - pl || 1), 0, 1);
        line.moveTo(px + (x - px) * a, py + (y - py) * a);
        line.lineTo(px + (x - px) * b, py + (y - py) * b);
      });
      line.stroke();
      done = to;
      if (t < 1) return;
    }
  };

  canvas.setAttribute('aria-hidden', 'true');
  img.after(canvas);
  let clock = 0, last = performance.now();
  await new Promise<void>(finish => requestAnimationFrame(function frame(now) {
    clock += Math.min(now - last, 100); // picks up where it left off if the tab was hidden
    last = now;
    const t = clamp(clock / PACE[name], 0, 1), blue = clamp((clock - PACE[name] + 250) / BLEED, 0, 1);
    drawTo(route * (t + (ease(t) - t) * .6));

    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(pen, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(ink, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    if (blue) {
      const soft = 46, reach = (1 - (1 - blue) ** 2.2) * (furthest + soft);
      for (let i = 0; i < arrives.length; i++) patch.data[i * 4 + 3] = arrives[i] < 0 ? 0 : clamp((reach - arrives[i]) / soft, 0, 1) * 255;
      washCtx.putImageData(patch, left, top);
      ctx.drawImage(wash, 0, 0);
      ctx.globalAlpha = clamp((blue - .7) / .3, 0, 1); // settle into the finished picture
      ctx.drawImage(finished, 0, 0);
      ctx.globalAlpha = 1;
    }
    if (blue < 1) requestAnimationFrame(frame);
    else finish();
  }));
  img.style.opacity = '';
  canvas.remove();
}

/** Smooth random patches between 0 and 1 */
function cloud(x: number, y: number): number {
  const at = (i: number, j: number) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
  const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
