#!/usr/bin/env node
/* OpenAEO consumer-app answer collector. Uses the visible Chrome profile through CDP.
   Saves each answer without echoing the prompt, because scorer treats file text as answer prose. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '..');
const outRoot = process.argv[2] || path.join(root, 'aeo', 'answers');
const concurrency = Number(process.env.COLLECT_CONCURRENCY || 6);
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',').map(s => s.trim())) : null;

function parsePrompts(file) {
  const rows = [];
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim());
    if (/^[pb]\d+$/.test(cells[0] || '')) rows.push({ id: cells[0], prompt: cells[1], type: cells[2] || '', words: cells[3] || '' });
  }
  return rows;
}

function norm(s) { return (s || '').replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim(); }
function visibleTextCleanup(text, prompt) {
  let t = norm(text);
  if (prompt) t = t.split(prompt).join('');
  t = t.split(prompt ? prompt.replace(/\?+$/, '') : '').join('');
  const kill = [
    /^\s*Log in\s*$/gmi, /^\s*Sign up for free\s*$/gmi, /^\s*Skip to main content\s*$/gmi,
    /^\s*Accessibility help\s*$/gmi, /^\s*AI Mode\s*$/gmi, /^\s*All\s*$/gmi, /^\s*Images\s*$/gmi,
    /^\s*Videos\s*$/gmi, /^\s*News\s*$/gmi, /^\s*More\s*$/gmi, /^\s*Sign in\s*$/gmi,
    /^\s*New chat\s*$/gmi, /^\s*Reset view\s*$/gmi, /^\s*Expand map\s*$/gmi
  ];
  for (const re of kill) t = t.replace(re, '');
  return norm(t);
}
function platformHref(href) {
  if (!href) return true;
  const bad = [
    'chatgpt.com/', 'openai.com/', 'gemini.google.com', 'support.google.com', 'accounts.google.com',
    'policies.google.com', 'www.google.com/search', 'www.google.com/webhp', 'google.com/travel',
    'google.com/finance', 'google.com/maps', 'maps.google.com', 'gstatic.com', 'googleusercontent.com',
    'mapbox.com', 'openstreetmap.org'
  ];
  return bad.some(x => href.includes(x));
}

async function extractChatGPT(page) {
  return await page.evaluate(() => {
    const pick = [...document.querySelectorAll('[data-message-author-role="assistant"], article')]
      .filter(e => (e.innerText || '').trim().length > 100).pop();
    const el = pick || document.body;
    const links = [...el.querySelectorAll('a[href]')].map(a => ({ text: (a.innerText || '').trim(), href: new URL(a.getAttribute('href'), location.href).href }));
    return { text: el.innerText || '', links };
  });
}
async function extractGemini(page) {
  return await page.evaluate(() => {
    const pick = [...document.querySelectorAll('model-response, message-content, .response-container, .markdown')]
      .filter(e => (e.innerText || '').trim().length > 100).pop();
    const el = pick || document.body;
    const links = [...el.querySelectorAll('a[href]')].map(a => ({ text: (a.innerText || '').trim(), href: new URL(a.getAttribute('href'), location.href).href }));
    const html = el.innerHTML || '';
    const embedded = [...new Set((html.match(/https?:\\?\/\\?\/[^\s"'<>\\]+/g) || [])
      .map(s => s.replaceAll('\\u003d', '=').replaceAll('\\u0026', '&').replaceAll('\\/', '/')
        .replace(/[.,;)\]}]+$/, '')))].map(href => ({ text: 'embedded source', href }));
    return { text: el.innerText || '', links: links.concat(embedded) };
  });
}
async function extractGoogleAI(page) {
  return await page.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    const links = [...main.querySelectorAll('a[href]')].map(a => ({ text: (a.innerText || '').trim(), href: new URL(a.getAttribute('href'), location.href).href }));
    return { text: main.innerText || '', links };
  });
}

const engines = {
  chatgpt: {
    url: 'https://chatgpt.com/',
    async submit(page, prompt) {
      const box = page.locator('textarea[aria-label="Chat with ChatGPT"], textarea[placeholder*="ChatGPT" i]').last();
      await box.waitFor({ timeout: 15000 });
      await box.fill(prompt);
      await box.press('Enter');
    },
    extract: extractChatGPT
  },
  gemini: {
    url: 'https://gemini.google.com/app',
    async submit(page, prompt) {
      const box = page.locator('[role="textbox"][aria-label*="prompt" i], [contenteditable="true"]').first();
      await box.waitFor({ timeout: 15000 });
      await box.click();
      await box.pressSequentially(prompt, { delay: 2 });
      await box.press('Enter');
    },
    extract: extractGemini
  },
  googleai: {
    url: 'https://www.google.com/search?udm=50',
    async submit(page, prompt) {
      const box = page.locator('textarea[placeholder="Ask anything"]').first();
      await box.waitFor({ timeout: 15000 });
      await box.fill(prompt);
      await box.press('Enter');
    },
    extract: extractGoogleAI
  },
  perplexity: {
    url: 'https://www.perplexity.ai/',
    async submit(page, prompt) {
      const box = page.locator('textarea').first();
      await box.waitFor({ timeout: 15000 });
      await box.fill(prompt);
      await box.press('Enter');
    },
    extract: async (page) => await page.evaluate(() => {
      const main = document.querySelector('main') || document.body;
      const links = [...main.querySelectorAll('a[href]')].map(a => ({ text: (a.innerText || '').trim(), href: new URL(a.getAttribute('href'), location.href).href }));
      return { text: main.innerText || '', links };
    })
  }
};

const redirectCache = new Map();
function isTrustedGoogleGoto(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return parsed.protocol === 'https:' &&
      (host === 'google.com' || host.endsWith('.google.com')) &&
      parsed.pathname === '/goto' &&
      parsed.searchParams.has('url');
  } catch {
    return false;
  }
}
async function resolveGoogleRedirect(url) {
  if (!isTrustedGoogleGoto(url)) return url;
  if (redirectCache.has(url)) return redirectCache.get(url);
  let final = url;
  try {
    const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0' } });
    final = res.headers.get('location') || url;
  } catch {}
  redirectCache.set(url, final);
  return final;
}

async function waitStable(page, extractor) {
  let last = '', stable = 0, best = { text: '', links: [] };
  const startedMs = Date.now();
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(2000);
    let data;
    try { data = await extractor(page); } catch { continue; }
    data.text = norm(data.text);
    if (data.text.length > best.text.length) best = data;
    if (data.text === last && data.text.length > 250) stable++;
    else stable = 0;
    last = data.text;
    const suspicious = /unusual activity has been detected|try again later|verify you are human/i.test(data.text) || (/searching the web/i.test(data.text) && data.text.length < 1200);
    if (stable >= 3 && Date.now() - startedMs > 14000 && !suspicious) return data;
  }
  return best;
}

async function runJob(browser, job) {
  const engine = engines[job.engine];
  const dir = path.join(outRoot, job.engine);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${job.id}.md`);
  if (fs.existsSync(out) && fs.statSync(out).size > 700) return { ...job, status: 'exists' };
  const page = await browser.contexts()[0].newPage();
  const started = new Date().toISOString();
  try {
    await page.goto(engine.url, { waitUntil: 'domcontentloaded', timeout: 35000 });
    await page.waitForTimeout(1800 + Math.floor(Math.random() * 1200));
    await engine.submit(page, job.prompt);
    const raw = await waitStable(page, engine.extract);
    let text = visibleTextCleanup(raw.text, job.prompt);
    let links = [];
    const seen = new Set();
    for (const l of raw.links || []) {
      let href = l.href;
      if (!href || !/^https?:/.test(href)) continue;
      if (href.includes('/goto?url=')) href = await resolveGoogleRedirect(href);
      href = href.replace(/#.*$/, '');
      if (platformHref(href) || seen.has(href)) continue;
      seen.add(href);
      links.push({ text: (l.text || '').replace(/\s+/g, ' ').trim().slice(0, 140), href });
      if (links.length >= 30) break;
    }
    if (/unusual activity has been detected/i.test(text)) throw new Error('consumer app rate limit/interstitial');
    if (text.length < 250 || (/searching the web/i.test(text) && text.length < 1200)) throw new Error(`thin/empty extraction (${text.length} chars)`);
    const body = [
      `engine: ${job.engine}`,
      `collected_at: ${started}`,
      `sample: ${process.env.SAMPLE || 1}`,
      'note: echoed prompt, sign-in/navigation chrome, and interface labels removed; answer text otherwise unchanged.',
      '',
      text,
      '',
      '## Links observed',
      ...(links.length ? links.map(l => `- [${l.text || l.href}](${l.href})`) : ['- none exposed in the consumer answer surface'])
    ].join('\n');
    fs.writeFileSync(out, body + '\n');
    return { ...job, status: 'ok', chars: text.length, links: links.length, url: page.url() };
  } catch (e) {
    return { ...job, status: 'error', error: String(e.message || e), url: page.url() };
  } finally {
    await page.close().catch(() => {});
  }
}

(async () => {
  const prompts = parsePrompts(path.join(root, 'aeo', 'prompts.md')).filter(p => !only || only.has(p.id));
  const jobs = [];
  for (const p of prompts) for (const engine of Object.keys(engines)) jobs.push({ ...p, engine });
  const browser = await chromium.connectOverCDP('http://localhost:29229');
  const results = [];
  let idx = 0;
  async function worker() {
    while (idx < jobs.length) {
      const job = jobs[idx++];
      const res = await runJob(browser, job);
      results.push(res);
      console.log(`${res.status.toUpperCase()} ${res.engine}/${res.id} ${res.chars || ''}${res.error ? ' ' + res.error : ''}`);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  fs.mkdirSync(outRoot, { recursive: true });
  fs.writeFileSync(path.join(outRoot, 'collection-status.json'), JSON.stringify({ collected_at: new Date().toISOString(), results }, null, 2));
  console.log(`DONE ok/existing ${results.filter(r => r.status !== 'error').length}/${results.length}; errors ${results.filter(r => r.status === 'error').length}`);
  await browser.close();
})();
