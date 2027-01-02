// Password for the AI page, its project pages, their pictures and the games: everything under /ai.
// Vercel runs this before it serves a file; the local dev server doesn't, so there is no password there.
// The right password is turned into a key, which is kept in a cookie for 30 days. Only a fingerprint of the
// key is stored here, as this repo is public. To change the password, run this with the new one, in lower
// case, and paste the result into FINGERPRINT (everyone will have to enter the new password):
//   node -e "const c=require('crypto');console.log(c.createHash('sha256').update(c.scryptSync('NEW PASSWORD','oliverbibby.com/ai',32).toString('hex')).digest('hex'))"
import { createHash, scryptSync } from 'node:crypto';
import { next } from '@vercel/functions';

const FINGERPRINT = '9cb4a030b12298541d422b21801d85a0e5d5185c5ee0ec33ac5ce20d68653445';
const COOKIE = 'ai_key';

// The second pattern catches addresses that spell /ai with % codes, which Vercel would otherwise still serve
export const config = { runtime: 'nodejs', matcher: ['/ai', '/ai/:path*', '/(.*%.*)'] };

const opens = key => createHash('sha256').update(key).digest('hex') === FINGERPRINT;

export default async function middleware(request) {
  const url = new URL(request.url);
  let path = url.pathname;
  try { path = decodeURIComponent(path); } catch { /* not valid % codes: use it as it is */ }
  path = new URL(path.replace(/^\/+/, '/'), url.origin).pathname; // also settles any ../ that was hidden in % codes
  if (!/^\/ai(\/|$)/i.test(path)) return next();

  const cookie = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})`));
  if (cookie && opens(cookie[1])) return next();

  let wrong = false;
  if (request.method === 'POST') {
    let typed = '';
    try { typed = String((await request.formData()).get('password') || ''); } catch { /* not our form */ }
    // phones like to add a capital letter or a space
    const key = scryptSync(typed.slice(0, 200).trim().toLowerCase(), 'oliverbibby.com/ai', 32).toString('hex');
    if (opens(key)) {
      return new Response(null, {
        status: 303,
        headers: {
          location: path + url.search,
          'set-cookie': `${COOKIE}=${key}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`,
          'cache-control': 'no-store',
        },
      });
    }
    wrong = true;
  }
  return new Response(page(wrong), {
    status: 401,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' },
  });
}

const page = wrong => `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Password needed | Oliver Bibby</title>
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#030712">
<link rel="icon" href="/icon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400..600&family=Source+Serif+4:opsz,wght@8..60,300..500&display=swap">
<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; padding: 28px clamp(20px, 5vw, 72px) 64px; display: flex; flex-direction: column; background: #030712; color: #F8FAFC; font: 400 1.125rem/1.55 'Libre Franklin', system-ui, sans-serif; }
.logo { align-self: start; }
.logo img { display: block; filter: brightness(0) invert(1); }
main { width: 100%; max-width: 440px; margin: auto; padding-top: 48px; }
h1 { font: 400 clamp(2.25rem, 5vw, 3rem)/1.1 'Source Serif 4', Georgia, serif; letter-spacing: -.02em; }
p { margin-top: 14px; color: #A3AEC0; }
label { display: block; margin: 32px 0 8px; font-weight: 600; font-size: 1rem; }
input, button { width: 100%; min-height: 52px; border-radius: 4px; font: inherit; }
input { padding: 0 16px; border: 1px solid #64748B; background: none; color: inherit; }
button { margin-top: 16px; border: 0; background: #F8FAFC; color: #030712; font-weight: 600; cursor: pointer; }
button:hover { background: #A5B4FC; }
:focus-visible { outline: 2px solid #A5B4FC; outline-offset: 3px; }
.wrong { margin-top: 8px; font-size: 1rem; color: #FCA5A5; }
</style>
</head>
<body>
<a class="logo" href="/"><img src="/oliver-bibby.svg" width="151" height="30" alt="Oliver Bibby, home"></a>
<main>
  <h1>This page is private</h1>
  <p>Enter the password to see the AI projects.</p>
  <form method="post">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${wrong ? ' aria-invalid="true" aria-describedby="wrong"' : ''}>
    ${wrong ? '<p class="wrong" id="wrong" role="alert">That password isn’t right. Please try again.</p>' : ''}
    <button>Continue</button>
  </form>
</main>
</body>
</html>`;
