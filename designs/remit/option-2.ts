// Option 2: three short videos tied to the scroll. They play forwards on the way down and backwards on the way up.
// Decoration only: hidden from screen readers. For reduced motion, or if a video can't load, the still picture stays.
import { clamp } from '../../src/hero/util';

const section = document.querySelector('.three')!;
const videos = [...section.querySelectorAll<HTMLVideoElement>('.figure')];
const at = videos.map(() => 0); // how far through each one is, from 0 to 1

let frame = 0, last = 0;
const tick = (now: number) => {
  frame = requestAnimationFrame(tick);
  const ease = 1 - Math.exp(-9 * Math.min(now - last, 50) / 1000);
  last = now;
  videos.forEach((video, i) => {
    // Starts as the picture comes up from the bottom of the window and finishes in the upper third, each a touch after the last
    const box = video.getBoundingClientRect(), middle = box.top + box.height / 2;
    const goal = clamp((innerHeight - box.top) / (innerHeight * .66 + box.height / 2) - i * .05, 0, 1);
    at[i] = middle < 0 ? 1 : at[i] + (goal - at[i]) * ease;
    const time = at[i] * (video.duration - .05);
    if (video.readyState > 1 && !video.seeking && Math.abs(time - video.currentTime) > .02) video.currentTime = time;
  });
};

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Fetched whole once the page itself has loaded, so any moment can be shown straight away. Playing for an instant
  // makes iPhones load the video, not just its details
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    for (const video of videos) {
      fetch(video.src).then(file => file.blob()).then(file => {
        video.src = URL.createObjectURL(file);
        video.preload = 'auto';
        return video.play();
      }).then(() => video.pause()).catch(() => {});
    }
  }, { rootMargin: '1200px' });
  const watch = () => near.observe(section);
  if (document.readyState === 'complete') watch();
  else addEventListener('load', watch);

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  }, { rootMargin: '60px' }).observe(section);
}
