import { readFile } from 'node:fs/promises';

const host = 'ifedayo-idowu.pages.dev';
const origin = `https://${host}`;
const keyFile = '9d666990470d50d89b872a7c118240f0.txt';
const endpoint = 'https://api.indexnow.org/indexnow';
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

async function main(args) {
  if (args.length && (args.length !== 1 || args[0] !== '--dry-run')) {
    throw new Error('Usage: npm run indexnow -- [--dry-run]');
  }

  const [sitemap, keyContents] = await Promise.all([
    readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8'),
    readFile(new URL(`../public/${keyFile}`, import.meta.url), 'utf8'),
  ]);
  const key = keyContents.trim();
  if (!/^[a-f0-9]{32}$/.test(key) || keyFile !== `${key}.txt`) {
    throw new Error('The IndexNow key must match the public key filename.');
  }

  const urlList = Array.from(sitemap.matchAll(/<loc>([^<]*)<\/loc>/g), ([, loc]) =>
    loc.trim().replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => entities[entity]),
  );
  if (!urlList.length || urlList.some((url) => new URL(url).origin !== origin)) {
    throw new Error(`The sitemap must contain URLs on ${origin}.`);
  }

  const body = JSON.stringify({ host, key, keyLocation: `${origin}/${keyFile}`, urlList }, null, 2);
  if (args[0] === '--dry-run') {
    console.log(body);
    return;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
  if (!response.ok) throw new Error(`IndexNow returned HTTP ${response.status}.`);
  console.log(`IndexNow received ${urlList.length} URLs (HTTP ${response.status}).`);
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
