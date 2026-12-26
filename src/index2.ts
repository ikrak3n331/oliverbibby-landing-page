// Behaviour for index2.html, the draft homepage: the top bar, the hero background, the animation player and the project hover.
import type { HeroStory } from './hero/story';
import { clamp } from './hero/util';
import { initDunes } from './dunes';

// ── Top bar ──────────────────────────────────────────────────
// Slides in when someone scrolls back up, and away again on the way down. It stays hidden
// while the headline is on screen, so the name is never shown twice.
const bar = document.querySelector('.head')!;
const headline = document.querySelector('h1')!;
const scrolled = () => clamp(scrollY, 0, document.documentElement.scrollHeight - innerHeight); // ignores overscroll bounce
let from = scrolled();
let jumped = false;
addEventListener('scroll', () => {
  const y = scrolled();
  if (jumped || headline.getBoundingClientRect().bottom > 0 || y > from) bar.classList.remove('show');
  else if (y < from - 4) bar.classList.add('show');
  else return; // too small to count yet
  from = y;
  jumped = false;
}, { passive: true });
// Following a link to a section shouldn't bring the bar down over its heading
document.addEventListener('click', e => { if ((e.target as Element).closest('a[href^="#"]')) jumped = true; });

// ── Hero background ──────────────────────────────────────────
const dunes = initDunes(document.querySelector<HTMLElement>('#about')!);

// ── Watch Animation ──────────────────────────────────────────
const player = document.querySelector<HTMLDialogElement>('.player')!;
let story: HeroStory | undefined;
let start: typeof import('./hero/story').initHeroStory | undefined;
const load = async () => { start = (await import('./hero/story')).initHeroStory; };

// Fetched ahead of time, because Safari only allows sound that starts in the same moment as the click
addEventListener('load', () => setTimeout(load, 800));
document.querySelector('.watch')!.addEventListener('click', async () => {
  player.showModal();
  dunes.pause();
  if (story) {
    story.play();
    return;
  }
  if (!start) await load();
  // it may have been closed, or opened twice, while loading
  if (player.open && !story) story = start!(player.querySelector<HTMLElement>('.hero--story')!, true);
});
player.addEventListener('close', () => { story?.stop(); dunes.play(); });
player.querySelector('.player__close')!.addEventListener('click', () => player.close());
player.querySelector('a[href="#work"]')!.addEventListener('click', () => player.close());

// ── Project images ───────────────────────────────────────────
// Hovering (or tabbing to) a project lifts its images over the row. The fan trails the cursor and tilts with speed.
// Without this script the table is still complete and every row still links.
const table = document.querySelector<HTMLTableElement>('.ledger')!;
const body = table.tBodies[0];
const mouse = matchMedia('(hover: hover) and (pointer: fine)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const rowOf = (e: Event) => (e.target as Element).closest('tr');
let now: HTMLTableRowElement | null = null;
let byKey = false, frame = 0, last = 0, x = 0, y = 0, tilt = 0, goalX = 0, goalY = 0;

const paint = () => {
  body.style.setProperty('--x', x.toFixed(1) + 'px');
  body.style.setProperty('--y', y.toFixed(1) + 'px');
  body.style.setProperty('--r', tilt.toFixed(2) + 'deg');
};
const step = (time: number): void => {
  const dt = Math.min(.05, (time - last) / 1000), dx = goalX - x, dy = goalY - y;
  last = time;
  x += dx * (1 - Math.exp(-10 * dt));
  y += dy * (1 - Math.exp(-10 * dt));
  tilt += (clamp(dx * .07, -14, 14) - tilt) * (1 - Math.exp(-9 * dt));
  paint();
  frame = Math.abs(dx) + Math.abs(dy) + Math.abs(tilt) > .2 ? requestAnimationFrame(step) : 0;
};
// Sit just above the pointer so the row stays readable, or below it near the top of the window
const aim = (px: number, py: number): void => {
  const half = Math.min(355, innerWidth / 2), tall = 300;
  goalX = clamp(px, half, innerWidth - half);
  goalY = py - 26 < tall ? py + tall + 24 : py - 26;
  if (calm.matches) { x = goalX; y = goalY; tilt = 0; paint(); }
  else if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
};
const aimAtRow = (row: HTMLTableRowElement): void => { const b = row.getBoundingClientRect(); aim(b.left + b.width * .68, b.top + 18); };
const show = (row: HTMLTableRowElement): void => {
  if (row === now) return;
  if (!now) { x = goalX; y = goalY; tilt = 0; paint(); }
  now?.classList.remove('now');
  now = row;
  row.classList.add('now');
  table.classList.add('on');
};
const hide = () => { now?.classList.remove('now'); now = null; table.classList.remove('on'); };

body.addEventListener('pointermove', e => {
  const row = rowOf(e);
  if (!row || !mouse.matches || e.pointerType === 'touch') return;
  byKey = false;
  if (!calm.matches || row !== now) aim(e.clientX, e.clientY);
  show(row);
});
body.addEventListener('pointerover', e => {
  const row = rowOf(e);
  if (row && now && row !== now && !byKey && e.pointerType !== 'touch') show(row);
});
body.addEventListener('pointerleave', hide);
body.addEventListener('focusin', e => {
  if (!mouse.matches || !(e.target as Element).matches(':focus-visible')) return;
  byKey = true;
  const row = rowOf(e)!;
  aimAtRow(row);
  show(row);
});
body.addEventListener('focusout', () => { if (byKey) hide(); });
addEventListener('scroll', () => { if (byKey && now) aimAtRow(now); }, { passive: true });
