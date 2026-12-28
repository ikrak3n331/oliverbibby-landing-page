// Behaviour for index2.html, the draft homepage: the top bar, the animation player, the text coming in, the pen drawings and the dunes behind Get in touch.
import type { HeroStory } from './hero/story';
import { initBar } from './bar';
import { initDunes } from './dunes';
import { initReveal } from './reveal';
import { initSketches } from './sketches';

// Stays away while the headline is on screen, so the name is never shown twice
initBar(document.querySelector('h1')!);

// ── Watch Animation ──────────────────────────────────────────
const player = document.querySelector<HTMLDialogElement>('.player')!;
let story: HeroStory | undefined;
let start: typeof import('./hero/story').initHeroStory | undefined;
const load = async () => { start = (await import('./hero/story')).initHeroStory; };

// Fetched ahead of time, because Safari only allows sound that starts in the same moment as the click
addEventListener('load', () => setTimeout(load, 800));

// The dark screen opens through a circle that grows from the button, and closes back into it
const OPEN_MS = 900;
const CLOSE_MS = 750;
const watch = document.querySelector<HTMLElement>('.watch')!;
const still = matchMedia('(prefers-reduced-motion: reduce)');
let mask: Animation | undefined;
let closing = false;

const circle = (from: Element, grow: boolean): Animation => {
  const b = from.getBoundingClientRect();
  const x = b.left + b.width / 2;
  const y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const frames = [0, r].map(size => ({ clipPath: `circle(${size}px at ${x}px ${y}px)` }));
  return player.animate(grow ? frames : frames.reverse(), {
    duration: grow ? OPEN_MS : CLOSE_MS, easing: 'cubic-bezier(.7, 0, .3, 1)', fill: 'both',
  });
};

/** Runs `then` once the current state has been painted. */
const afterPaint = (then: () => void) => requestAnimationFrame(() => requestAnimationFrame(then));

/** Closes into the button, or into `into` when the button isn't what the visitor is going back to. */
const shut = (into: Element = watch, then?: () => void) => {
  if (closing || !player.open) return;
  closing = true;
  story?.stop();
  const done = () => { player.close(); then?.(); };
  if (still.matches) return done();
  const opening = !!mask;
  if (!mask) {
    mask = circle(into, false);
    mask.pause();
  }
  mask.onfinish = done;
  const shrink = () => {
    if (!closing) return; // already closed
    player.classList.remove('is-covered');
    if (opening) mask?.reverse(); // turn back from here
    else mask?.play();
  };
  // The mask has to be in place before the page behind it comes back
  if (player.classList.contains('is-covered')) afterPaint(shrink);
  else shrink();
};

watch.addEventListener('click', async () => {
  if (player.open) return;
  document.documentElement.style.setProperty('--scrollbar', `${innerWidth - document.documentElement.clientWidth}px`);
  player.showModal();
  if (!still.matches) {
    mask = circle(watch, true);
    mask.onfinish = () => {
      player.classList.add('is-covered');
      afterPaint(() => {
        if (closing || !player.open) return;
        mask?.cancel();
        mask = undefined;
      });
    };
  }
  // The story waits for the circle to cover the screen, then begins
  const opened = performance.now() + (still.matches ? 0 : OPEN_MS);
  const wait = () => Math.max(0, opened - performance.now()) / 1000;
  if (story) {
    story.play(wait());
    return;
  }
  if (!start) await load();
  // it may have been closed, or opened twice, while loading
  if (player.open && !closing && !story) story = start!(player.querySelector<HTMLElement>('.hero--story')!, true, wait());
});
player.addEventListener('cancel', e => { e.preventDefault(); shut(); }); // Escape
player.addEventListener('close', () => {
  story?.stop();
  mask?.cancel();
  mask = undefined;
  player.classList.remove('is-covered');
  closing = false;
});
player.querySelector('.player__close')!.addEventListener('click', () => shut());
// The page moves to the case studies behind the dark screen, which then closes into the link
const toWork = player.querySelector('a[href="#work"]')!;
toWork.addEventListener('click', () => shut(toWork, () => document.querySelector<HTMLElement>('#work')!.focus({ preventScroll: true })));

// ── Text coming in ───────────────────────────────────────────
initReveal();

// ── Pen drawings ─────────────────────────────────────────────
initSketches();

// ── Behind Get in touch ──────────────────────────────────────
initDunes(document.querySelector<HTMLElement>('.contact')!);
