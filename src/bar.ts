// The top bar, shared by every page. It slides away on the way down and back in when someone scrolls up.
import { clamp } from './hero/util';

/** Pass the headline to keep the bar away while it is on screen (the homepage, where the headline is the name
    and the bar would repeat it). Without one, the bar is there at the top of the page. */
export function initBar(headline?: Element): void {
  const bar = document.querySelector<HTMLElement>('.head')!;
  const scrolled = () => clamp(scrollY, 0, document.documentElement.scrollHeight - innerHeight); // ignores overscroll bounce
  let from = scrolled();
  let jumped = false;
  addEventListener('scroll', () => {
    const y = scrolled();
    if (headline ? headline.getBoundingClientRect().bottom > 0 : y < bar.offsetHeight) bar.classList.toggle('show', !headline);
    else if (jumped || y > from) bar.classList.remove('show');
    else if (y < from - 4) bar.classList.add('show');
    else return; // too small to count yet
    from = y;
    jumped = false;
  }, { passive: true });
  // Following a link to a section shouldn't bring the bar down over its heading
  document.addEventListener('click', e => { if ((e.target as Element).closest('a[href^="#"]')) jumped = true; });
}
