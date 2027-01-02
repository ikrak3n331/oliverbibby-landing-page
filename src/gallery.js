// The images and video page (ai/images-and-video/index.html): the filter buttons, and the large view.
// Without this file, every picture is still a plain link to its full size.
const items = [...document.querySelectorAll('.gallery a')];
const filters = [...document.querySelectorAll('.filters button')];
const count = document.querySelector('.count');
const box = document.querySelector('.viewer');
const stage = box.querySelector('.stage');
const caption = box.querySelector('.caption');
let shown = items;
let at = 0;

for (const button of filters) {
  button.addEventListener('click', () => {
    const want = button.dataset.show;
    shown = items.filter((a) => want === 'all' || a.dataset.kind === want || a.dataset.group === want);
    const keep = new Set(shown);
    for (const a of items) a.hidden = !keep.has(a);
    for (const b of filters) b.setAttribute('aria-pressed', String(b === button));
    count.textContent = `${shown.length} shown`;
  });
}

function show(n) {
  at = (n + shown.length) % shown.length;
  const a = shown[at];
  const isVideo = a.dataset.kind === 'video';
  const media = document.createElement(isVideo ? 'video' : 'img');
  if (isVideo) Object.assign(media, { controls: true, autoplay: true, loop: true, playsInline: true });
  else media.alt = a.querySelector('img').alt;
  // The small picture stands in until the full one arrives
  media.style.backgroundImage = `url("${a.querySelector('img').src}")`;
  const [w, h] = [a.querySelector('img').width, a.querySelector('img').height];
  media.style.aspectRatio = `${w} / ${h}`;
  media.style.setProperty('--ratio', w / h);
  media.src = a.href;
  stage.replaceChildren(media);
  caption.textContent = `${a.dataset.name}, ${at + 1} of ${shown.length}`;
}

document.querySelector('.gallery').addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  show(shown.indexOf(a));
  box.showModal();
});
box.querySelector('.prev').addEventListener('click', () => show(at - 1));
box.querySelector('.next-one').addEventListener('click', () => show(at + 1));
box.querySelector('.close').addEventListener('click', () => box.close());
stage.addEventListener('click', (e) => { if (e.target === stage) box.close(); });
box.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'VIDEO') return; // the arrow keys move through a playing video
  if (e.key === 'ArrowLeft') show(at - 1);
  if (e.key === 'ArrowRight') show(at + 1);
});
box.addEventListener('close', () => { stage.replaceChildren(); shown[at]?.focus(); });
