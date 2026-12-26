// Behaviour for the contact page: the top bar, the dunes behind the form, and sending the form (through Formspree)
import { initBar } from './bar';
import { initDunes } from './dunes';

initBar();
initDunes(document.querySelector<HTMLElement>('.contact')!);

const form = document.querySelector<HTMLFormElement>('.form')!;
const sent = document.querySelector<HTMLElement>('.sent')!;
const error = form.querySelector<HTMLElement>('.form__error')!;
const send = form.querySelector<HTMLButtonElement>('.button')!;
const required = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]')];

const mark = (field: Element, wrong: boolean) => wrong ? field.setAttribute('aria-invalid', 'true') : field.removeAttribute('aria-invalid');
required.forEach(field => field.addEventListener('input', () => { if (field.value.trim()) mark(field, false); }));

/** Marks what needs fixing and returns the message to show, or nothing when it is ready to send */
function check(): string {
  const empty = required.filter(field => !field.value.trim());
  required.forEach(field => mark(field, empty.includes(field)));
  if (empty.length) return `Please fill in the following fields: ${empty.map(field => field.labels![0].textContent).join(', ')}.`;
  const email = form.querySelector<HTMLInputElement>('[type="email"]')!;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return '';
  mark(email, true);
  return 'Please enter a valid email address.';
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  error.textContent = check();
  if (error.textContent) {
    form.querySelector<HTMLElement>('[aria-invalid]')!.focus();
    return;
  }
  send.disabled = true;
  send.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (response.ok) {
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
      form.reset();
    } else {
      const reply: { errors?: { message: string }[] } = await response.json().catch(() => ({}));
      error.textContent = reply.errors?.map(problem => problem.message).join(', ') || 'Something went wrong. Please try again.';
    }
  } catch {
    error.textContent = 'Network error. Please check your connection and try again.';
  }
  send.disabled = false;
  send.textContent = 'Send Message';
});

sent.querySelector('button')!.addEventListener('click', () => {
  sent.hidden = true;
  form.hidden = false;
  required[0].focus();
});
