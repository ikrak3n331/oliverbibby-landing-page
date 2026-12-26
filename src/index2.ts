// Behaviour for index2.html, the draft homepage: the top bar, the animation player, the pen drawings and the dunes behind Get in touch.
import type { HeroStory } from './hero/story';
import { initBar } from './bar';
import { initDunes } from './dunes';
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
document.querySelector('.watch')!.addEventListener('click', async () => {
  player.showModal();
  if (story) {
    story.play();
    return;
  }
  if (!start) await load();
  // it may have been closed, or opened twice, while loading
  if (player.open && !story) story = start!(player.querySelector<HTMLElement>('.hero--story')!, true);
});
player.addEventListener('close', () => story?.stop());
player.querySelector('.player__close')!.addEventListener('click', () => player.close());
player.querySelector('a[href="#work"]')!.addEventListener('click', () => player.close());

// ── Pen drawings ─────────────────────────────────────────────
initSketches();

// ── Behind Get in touch ──────────────────────────────────────
initDunes(document.querySelector<HTMLElement>('.contact')!);
