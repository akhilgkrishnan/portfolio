import fs from 'node:fs';
import path from 'node:path';

const HOST = 'akhilgkrishnan.me';
const INDEXNOW_KEY = 'e84f2c9a7b1d4e60a3c5f8b2d9e1047c';
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

function getUrlsFromSitemap() {
  const sitemapPath = path.resolve('dist/sitemap-0.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error('dist/sitemap-0.xml not found. Run `npm run build` first.');
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
}

async function main() {
  const cliUrls = process.argv.slice(2).filter((arg) => arg.startsWith('http'));
  const urlList = cliUrls.length > 0 ? cliUrls : getUrlsFromSitemap();

  if (urlList.length === 0) {
    console.log('No URLs to submit to IndexNow.');
    return;
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  const body = await res.text();
  if (!res.ok) {
    console.error(`IndexNow submission failed (${res.status}): ${body}`);
    process.exit(1);
  }

  console.log(
    `IndexNow accepted ${urlList.length} URL(s) (HTTP ${res.status}):\n${urlList.map((u) => `  - ${u}`).join('\n')}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
