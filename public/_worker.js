import { connect } from 'cloudflare:sockets';

const CANONICAL_HOST = 'dayorecovery.tech';
const REDIRECT_HOSTS = new Set([
  'www.dayorecovery.tech',
  'ifedayo-idowu.pages.dev',
]);

const SMTP_HOST = 'smtp.titan.email';
const SMTP_PORT = 465;
const CONTACT_TO = 'ifedayo@dayorecovery.tech';

function base64(str) {
  return btoa(unescape(encodeURIComponent(str)));
}

// Minimal SMTP-over-TLS client. Titan speaks implicit TLS on 465.
// Reads multiline replies correctly: a reply ends at a line "NNN " (space, not dash).
async function smtpSend({ user, pass, from, to, replyTo, subject, text }) {
  const socket = connect(
    { hostname: SMTP_HOST, port: SMTP_PORT },
    { secureTransport: 'on' }
  );
  await socket.opened;

  const writer = socket.writable.getWriter();
  const reader = socket.readable.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  async function readReply() {
    // SMTP here is strict lockstep: the server never speaks unprompted, so the
    // buffer holds exactly one reply. It is complete once a "NNN " line
    // (code + space) ends it; continuation lines use "NNN-".
    for (;;) {
      const match = /(?:^|\r\n)(\d{3}) /.exec(buffer);
      if (match) {
        const code = parseInt(match[1], 10);
        const raw = buffer;
        buffer = '';
        return { code, raw };
      }
      const { value, done } = await reader.read();
      if (done) throw new Error('smtp connection closed prematurely: ' + buffer);
      buffer += decoder.decode(value, { stream: true });
    }
  }

  async function cmd(line, expectHide) {
    await writer.write(new TextEncoder().encode(line + '\r\n'));
    return readReply();
  }

  try {
    const greet = await readReply();
    if (greet.code !== 220) throw new Error('smtp greeting refused');

    let r = await cmd('EHLO dayorecovery.tech');
    if (r.code !== 250) throw new Error('smtp ehlo refused');

    // AUTH LOGIN — universal on Titan. Credentials never leave the worker.
    r = await cmd('AUTH LOGIN');
    if (r.code !== 334) throw new Error('smtp auth init refused');
    r = await cmd(base64(user));
    if (r.code !== 334) throw new Error('smtp auth user refused');
    r = await cmd(base64(pass));
    if (r.code !== 235) throw new Error('smtp auth failed');

    r = await cmd(`MAIL FROM:<${from}>`);
    if (r.code !== 250) throw new Error('smtp mail-from refused');
    r = await cmd(`RCPT TO:<${to}>`);
    if (r.code !== 250) throw new Error('smtp rcpt-to refused');
    r = await cmd('DATA');
    if (r.code !== 354) throw new Error('smtp data refused');

    const safeSubject = subject.replace(/[\r\n]+/g, ' ').slice(0, 200);
    const headers = [
      `From: DAYO contact form <${from}>`,
      `To: ${to}`,
      `Reply-To: ${replyTo}`,
      `Subject: ${safeSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      'Content-Transfer-Encoding: 8bit',
    ];
    // Dot-stuff body lines per RFC 5321.
    const body = text.replace(/\r?\n/g, '\r\n').replace(/(^|\r\n)\./g, '$1..');
    const message = headers.join('\r\n') + '\r\n\r\n' + body + '\r\n.';
    await writer.write(new TextEncoder().encode(message + '\r\n'));
    r = await readReply();
    if (r.code !== 250) throw new Error('smtp message refused');

    await cmd('QUIT');
  } finally {
    try { writer.releaseLock(); } catch (e) { /* already released */ }
    try { reader.releaseLock(); } catch (e) { /* already released */ }
    try { socket.close(); } catch (e) { /* best effort */ }
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function thanksPage(ok) {
  const title = ok ? 'Message received.' : 'Something went wrong.';
  const body = ok
    ? 'Thank you. Your note is in my inbox and I will reply to the address you gave. If it is urgent, email ifedayo@dayorecovery.tech directly.'
    : 'The form hit a technical problem. Nothing was sent. Email ifedayo@dayorecovery.tech directly instead, it always works.';
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>body{font:1.1rem/1.6 system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;color:#111}a{color:inherit}</style></head><body><h1>${title}</h1><p>${body}</p><p><a href="/">&larr; Back to the site</a></p></body></html>`,
    { status: ok ? 200 : 502, headers: { 'content-type': 'text/html; charset=utf-8' } }
  );
}

async function handleContact(request, env) {
  if (request.method !== 'POST') {
    return new Response('method not allowed', { status: 405 });
  }

  let data;
  try {
    data = await request.formData();
  } catch (e) {
    return thanksPage(false);
  }

  // Honeypot: bots fill hidden fields, humans never see this one.
  // Pretend success and drop silently — no reason to tell a bot it failed.
  if ((data.get('company_website') || '').toString().trim() !== '') {
    return thanksPage(true);
  }

  const name = (data.get('name') || '').toString().trim().slice(0, 200);
  const email = (data.get('email') || '').toString().trim().slice(0, 200);
  const market = (data.get('market') || '').toString().trim().slice(0, 300);
  const message = (data.get('message') || '').toString().trim().slice(0, 5000);

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return new Response(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Missing details</title><style>body{font:1.1rem/1.6 system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem}</style></head><body><h1>Almost. A few details are missing.</h1><p>Name, a valid email address, and a message are required. <a href="/#contact">Go back and try again</a>.</p></body></html>`,
      { status: 400, headers: { 'content-type': 'text/html; charset=utf-8' } }
    );
  }

  const text = [
    `Contact form submission from dayorecovery.tech`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Market / business: ${market || '(not given)'}`,
    ``,
    `Message:`,
    message,
  ].join('\n');

  try {
    await smtpSend({
      user: env.TITAN_SMTP_USER,
      pass: env.TITAN_SMTP_PASS,
      from: env.TITAN_SMTP_USER,
      to: CONTACT_TO,
      replyTo: `${escapeHtml(name)} <${email}>`,
      subject: `Contact form: ${name}`,
      text,
    });
    return thanksPage(true);
  } catch (e) {
    return thanksPage(false);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (REDIRECT_HOSTS.has(url.hostname)) {
      url.hostname = CANONICAL_HOST;
      url.protocol = 'https:';
      // Fold Pages' directory redirect into the host redirect. Only normalize
      // known static pages, leaving files, missing paths and API routes alone.
      const path = url.pathname;
      if ((request.method === 'GET' || request.method === 'HEAD') &&
          (path.endsWith('/index.html') || /\/[^/.]+$/.test(path)) &&
          !path.startsWith('/api/')) {
        const directory = new URL(url);
        directory.pathname = path.endsWith('/index.html')
          ? path.slice(0, -'index.html'.length)
          : path + '/';
        const asset = await env.ASSETS.fetch(new Request(directory, { method: 'HEAD', redirect: 'manual' }));
        if (asset.status === 200) url.pathname = directory.pathname;
      }
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/contact') {
      return handleContact(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
