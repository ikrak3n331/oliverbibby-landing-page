// Behaviour shared by the pages other than the homepage: the top bar, the text coming in, and the dunes behind
// the foot of a case study or the contact form.
import { initBar } from './bar';
import { initDunes } from './dunes';
import { initReveal } from './reveal';

initBar();
initReveal();
document.querySelectorAll<HTMLElement>('.next, .contact').forEach(initDunes);
