// Finds freely licensed Wikimedia Commons photos whose CAMERA position is close to each pin,
// and writes a contact sheet (public/_contact.html) to pick from by eye.
// Chosen files go into spots-src.mjs as `img: 'File:….jpg'`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { SPOTS } from './spots-src.mjs';

const UA = 'spot-seed-builder/0.1';
const FILE = new URL('./.candidates.json', import.meta.url);
const cache = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (h) => (h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const get = async (url, tries = 6) => {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (r.status === 429 && tries > 0) {
    await sleep(Math.max(8000, (+r.headers.get('retry-after') || 0) * 1000));
    return get(url, tries - 1);
  }
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};
// only spots that still have no photo are searched and shown
const HAVE = new Set(JSON.parse(readFileSync(new URL('../src/data/spots.json', import.meta.url), 'utf8')).filter((c) => c.photoUrl).map((c) => c.id));
const FREE = /^(CC0|CC BY|CC-BY|Public domain|PD|Attribution|No restrictions|KOGL Type 1)/i;

for (const s of SPOTS) {
  if (HAVE.has(s.id)) continue;
  // second pass: spots that found nothing get a wider circle
  const retry = cache[s.id] && !cache[s.id].length && !cache[s.id].wide;
  if (cache[s.id] && !retry) continue;
  await sleep(1200);
  const radius = retry ? 160 : s.cat === 'food' || s.cat === 'nightlife' ? 40 : 70;
  const url =
    'https://commons.wikimedia.org/w/api.php?format=json&origin=*&action=query&generator=geosearch' +
    `&ggscoord=${s.lat}|${s.lng}&ggsradius=${radius}&ggsnamespace=6&ggslimit=40` +
    '&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=250';
  try {
    const j = await get(url);
    cache[s.id] = Object.values(j.query?.pages ?? {})
      .map((p) => ({ p, i: p.imageinfo?.[0] }))
      .filter(({ i }) => i && i.mime === 'image/jpeg' && i.width >= 1000)
      .filter(({ i }) => FREE.test(strip(i.extmetadata?.LicenseShortName?.value)))
      .sort((a, b) => a.p.index - b.p.index)
      .slice(0, 12)
      .map(({ p, i }) => ({ title: p.title, thumb: i.thumburl.split('?')[0], lic: strip(i.extmetadata?.LicenseShortName?.value) }));
    if (retry) cache[s.id].wide = true;
    console.log(s.id, cache[s.id].length);
  } catch (e) {
    console.log(s.id, 'error', e.message);
  }
  writeFileSync(FILE, JSON.stringify(cache, null, 1));
}

const cur = JSON.parse(readFileSync(new URL('../src/data/spots.json', import.meta.url), 'utf8'));
const rows = SPOTS.filter((s) => !HAVE.has(s.id)).map((s, n) => {
  const now = cur.find((c) => c.id === s.id)?.photoUrl;
  const cells = (cache[s.id] ?? []).slice(0, 8)
    .map((c, k) => `<figure><img loading="lazy" src="${c.thumb}"><figcaption>${k + 1}</figcaption></figure>`)
    .join('');
  return `<section><h2>${n + 1}. ${s.id}</h2><div><figure class="now">${now ? `<img loading="lazy" src="${now.replace('/960px-', '/250px-')}">` : '<i>none</i>'}<figcaption>now</figcaption></figure>${cells}</div></section>`;
}).join('\n');
writeFileSync(
  new URL('../public/_contact.html', import.meta.url),
  `<!doctype html><meta charset="utf-8"><style>body{font:12px system-ui;margin:8px}h2{font-size:13px;margin:10px 0 2px}div{display:flex;gap:4px;flex-wrap:wrap}figure{margin:0;width:118px;position:relative}img{width:118px;height:84px;object-fit:cover;display:block}figcaption{position:absolute;left:0;top:0;background:#000;color:#fff;padding:0 4px;font-weight:700}.now{outline:3px solid #f43}</style>${rows}`,
);
console.log('contact sheet written');
