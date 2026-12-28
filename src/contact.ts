// The contact page: the dunes behind it, and sending the form without leaving the page.
import './pages';
import { initDunes } from './dunes';

initDunes(document.querySelector<HTMLElement>('.contact')!);

const form = document.querySelector<HTMLFormElement>('.form')!;
const sent = document.querySelector<HTMLElement>('.sent')!;
const error = form.querySelector<HTMLElement>('.form__error')!;
const submit = form.querySelector<HTMLButtonElement>('button')!;
const required = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]')];
const label = submit.textContent!;

const busy = (on: boolean) => {
  submit.disabled = on;
  submit.textContent = on ? 'Sending…' : label;
};

form.noValidate = true; // our own messages, below
required.forEach(field => field.addEventListener('input', () => field.removeAttribute('aria-invalid')));

function validate(): boolean {
  const empty = required.filter(field => !field.value.trim());
  const email = required.filter(field => field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
  const wrong = empty.length ? empty : email;
  wrong.forEach(field => field.setAttribute('aria-invalid', 'true'));
  wrong[0]?.focus();
  if (empty.length) error.textContent = `Please fill in: ${empty.map(field => field.labels![0].textContent).join(', ')}.`;
  else if (email.length) error.textContent = 'Please enter a valid email address.';
  return !wrong.length;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  error.textContent = '';
  if (!validate()) return;
  busy(true);
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (response.ok) {
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } else {
      const { errors } = await response.json().catch(() => ({})) as { errors?: { message: string }[] };
      error.textContent = errors?.map(({ message }) => message).join(', ') || 'Something went wrong. Please try again.';
    }
  } catch {
    error.textContent = 'Network error. Please check your connection and try again.';
  }
  busy(false);
});

sent.querySelector('button')!.addEventListener('click', () => {
  form.reset();
  sent.hidden = true;
  form.hidden = false;
  required[0].focus();
});
