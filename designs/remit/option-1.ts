// Option 1: load three.js only when the section is getting close, so the top of the page stays quick
const canvases = [...document.querySelectorAll<HTMLCanvasElement>('.figure')];
const near = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return;
  near.disconnect();
  (await import('./figures')).initFigures(canvases);
}, { rootMargin: '700px' });
near.observe(canvases[0].closest('.three')!);
export {};
