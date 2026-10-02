// Serves the static site and handles the contact form.
//
// POST /api/contact sends the form as an e-mail with the send_email binding CONTACT_MAILER,
// from FROM_ADDRESS (a var) to CONTACT_TO (a secret). Nothing is stored. Everything else
// falls through to the static assets in site/.

import { EmailMessage } from 'cloudflare:email';

const field = (form, name, max) => String(form.get(name) ?? '').trim().slice(0, max);

/** Build a minimal plain-text MIME message; headers are kept free of user input except Reply-To. */
function mime({ from, to, replyTo, subject, body }) {
  const safe = s => s.replace(/[\r\n]+/g, ' ');
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Reply-To: ${safe(replyTo)}`,
    `Subject: ${safe(subject)}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    '',
    body,
  ].join('\r\n');
}

async function handleContact(request, env) {
  const form = await request.formData();
  const lang = field(form, 'lang', 5) || '';
  const base = lang && lang !== env.MAIN_LANG ? `/${lang}` : '';
  const name = field(form, 'name', 120);
  const email = field(form, 'email', 200);
  const message = field(form, 'message', 5000);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message) {
    return Response.redirect(new URL(`${base}/contact/failed/`, request.url), 303);
  }
  try {
    const raw = mime({
      from: env.FROM_ADDRESS,
      to: env.CONTACT_TO,
      replyTo: email,
      subject: `Contact: ${name}`,
      body: `${name} <${email}>\n\n${message}`,
    });
    await env.CONTACT_MAILER.send(new EmailMessage(env.FROM_ADDRESS, env.CONTACT_TO, raw));
    return Response.redirect(new URL(`${base}/contact/sent/`, request.url), 303);
  } catch {
    return Response.redirect(new URL(`${base}/contact/failed/`, request.url), 303);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact' && request.method === 'POST') return handleContact(request, env);
    return env.ASSETS.fetch(request);
  },
};
