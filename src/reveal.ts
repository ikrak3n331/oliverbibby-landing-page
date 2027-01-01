// Text slides up a little and fades in the first time it comes on screen. The headline block at the top does the same
// as the page opens, from site.css alone. The movement is set there too, under "Text coming in".
const TEXT = [
  '.label', 'h2', '.intro', '.three h3', '.three p', '.three .tags', '.four h3', '.four p', '.ledger tr > *',
  '.rules h3', '.rules p', '.quote p', '.quote figcaption', '.contact .button', '.prose > *', '.pull p', '.next .body',
  '.projects h3', '.projects p', '.links h3', '.links li',
].map(s => `.row:not(.profile) ${s}`).join();

const STEP = 45; // ms between pieces that arrive together
const MOST = 225; // ms the last of them waits

export function initReveal(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach(({ target }, i) => {
      seen.unobserve(target);
      (target as HTMLElement).style.animationDelay = `${Math.min(i * STEP, MOST)}ms`;
      target.classList.add('is-in');
    });
  }, { rootMargin: '0px 0px -7% 0px' });

  const text = [...document.querySelectorAll<HTMLElement>(TEXT)];
  // Only what is still below the screen, so nothing already being read disappears
  text.filter(el => el.getBoundingClientRect().top > innerHeight).forEach(el => {
    el.classList.add('rise');
    el.addEventListener('animationend', () => {
      el.classList.remove('rise', 'is-in');
      el.style.animationDelay = '';
    }, { once: true });
    seen.observe(el);
  });
}
