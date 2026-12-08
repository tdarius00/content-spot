// Builds src/data/spots.json from tools/spots-src.mjs.
// - cross-checks every pin against OpenStreetMap (Nominatim) and prints the distance
// - fetches a freely licensed photo + credit from Wikipedia / Wikimedia Commons
// Results are cached in tools/.cache.json, so reruns only fetch what is new.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { SPOTS, HOUSE_CREATOR } from './spots-src.mjs';
import { FIX } from './spot-fixes.mjs';

const UA = 'spot-seed-builder/0.1';
const CACHE = new URL('./.cache.json', import.meta.url);
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : { osm: {}, wiki: {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url, tries = 5) => {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (r.status === 429 && tries > 0) {
    await sleep(Math.max(5000, (+r.headers.get('retry-after') || 0) * 1000));
    return get(url, tries - 1);
  }
  if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 60)}`);
  return r.json();
};
const km = (a, b, c, d) => {
  const R = 6371, rad = (x) => (x * Math.PI) / 180;
  const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const strip = (html) => (html || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function osm(q) {
  if (q in cache.osm) return cache.osm[q];
  await sleep(1100);
  const j = await get(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
  return (cache.osm[q] = j[0] ? { lat: +j[0].lat, lng: +j[0].lon, name: j[0].display_name } : null);
}

async function wiki(title) {
  if (!title) return {};
  if (title in cache.wiki) return cache.wiki[title];
  await sleep(700);
  const api = 'https://en.wikipedia.org/w/api.php?format=json&origin=*&redirects=1';
  const p = await get(`${api}&action=query&prop=pageimages|coordinates&piprop=name&titles=${encodeURIComponent(title)}`);
  const page = Object.values(p.query.pages)[0];
  const out = { coord: page.coordinates?.[0] ? { lat: page.coordinates[0].lat, lng: page.coordinates[0].lon } : null };
  if (page.pageimage) {
    const c = await get(
      `https://commons.wikimedia.org/w/api.php?format=json&origin=*&action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=${encodeURIComponent('File:' + page.pageimage)}`,
    );
    const info = Object.values(c.query.pages)[0].imageinfo?.[0];
    if (info) {
      const m = info.extmetadata || {};
      out.photo = {
        url: info.thumburl.split('?')[0],
        page: info.descriptionurl,
        artist: strip(m.Artist?.value).slice(0, 60),
        license: strip(m.LicenseShortName?.value),
      };
    }
  }
  return (cache.wiki[title] = out);
}

// a hand-picked Commons file (spot.img) replaces the Wikipedia lead image
async function commonsFile(title) {
  cache.img ??= {};
  if (title in cache.img) return cache.img[title];
  await sleep(700);
  const c = await get(
    `https://commons.wikimedia.org/w/api.php?format=json&origin=*&action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=${encodeURIComponent(title)}`,
  );
  const info = Object.values(c.query.pages)[0].imageinfo?.[0];
  if (!info) return (cache.img[title] = null);
  const m = info.extmetadata || {};
  return (cache.img[title] = {
    url: info.thumburl.split('?')[0],
    page: info.descriptionurl,
    artist: strip(m.Artist?.value).slice(0, 60),
    license: strip(m.LicenseShortName?.value),
  });
}

const out = [];
const report = [];
for (const s of SPOTS) {
  let o = null, w = {};
  try { o = await osm(s.osm); } catch (e) { report.push(`${s.id}: osm error ${e.message}`); }
  try { w = await wiki(s.wiki); } catch (e) { report.push(`${s.id}: wiki error ${e.message}`); }
  const dO = o ? Math.round(km(s.lat, s.lng, o.lat, o.lng) * 1000) : null;
  const dW = w.coord ? Math.round(km(s.lat, s.lng, w.coord.lat, w.coord.lng) * 1000) : null;
  report.push(
    `${s.id.padEnd(30)} osm ${dO == null ? '   –' : String(dO).padStart(5) + ' m'}  wiki ${dW == null ? '   –' : String(dW).padStart(5) + ' m'}  photo ${w.photo ? w.photo.license || '?' : 'none'}${o ? '' : '   (osm: no match)'}`,
  );
  const fx = FIX[s.id];
  if (fx) {
    const rad = Math.PI / 180, was = [s.lat, s.lng, s.f];
    const pt = async (v) => (v === 'o' ? o : v === 'w' ? w.coord : Array.isArray(v) ? { lat: v[0], lng: v[1] } : await osm(v));
    const subj = fx.t ? await pt(fx.t).catch(() => null) : null;
    if (fx.p) {
      const at = await pt(fx.p);
      if (at) {
        s.lat = at.lat; s.lng = at.lng;
        if (fx.off) {
          s.lat += (fx.off[0] * Math.cos(fx.off[1] * rad)) / 111320;
          s.lng += (fx.off[0] * Math.sin(fx.off[1] * rad)) / (111320 * Math.cos(s.lat * rad));
        }
        s.lat = +s.lat.toFixed(5); s.lng = +s.lng.toFixed(5);
      } else report.push(`${s.id}: FIX position not found`);
    }
    if (fx.f != null) s.f = fx.f;
    if (fx.t) {
      if (subj && km(s.lat, s.lng, subj.lat, subj.lng) > 0.012)
        s.f = Math.round((Math.atan2((subj.lng - s.lng) * Math.cos(s.lat * rad), subj.lat - s.lat) / rad + 360) % 360);
      else report.push(`${s.id}: FIX target not usable`);
    }
    report.push(`   FIX ${s.id}: moved ${Math.round(km(was[0], was[1], s.lat, s.lng) * 1000)} m, facing ${was[2] ?? '-'} -> ${s.f ?? '-'}${subj ? `, subject ${Math.round(km(s.lat, s.lng, subj.lat, subj.lng) * 1000)} m away` : ''}`);
  }
  if (s.img) {
    try { const picked = await commonsFile(s.img); if (picked) w = { ...w, photo: picked }; else report.push(`${s.id}: picked file not found`); }
    catch (e) { report.push(`${s.id}: picked file error ${e.message}`); }
  }
  const ok = w.photo && /^(CC|Public domain|PD|Attribution|No restrictions|FAL|GFDL|KOGL Type 1)/i.test(w.photo.license);
  if (out.length % 20 === 0) writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  out.push({
    id: s.id, name: s.name, city: s.city, cityName: s.cityName, country: s.country,
    lat: s.lat, lng: s.lng, category: s.cat, description: s.d, howToFind: s.how,
    ...(s.f != null && { facing: s.f }), bestTime: s.t, crowd: s.c,
    cost: s.paid ? 'paid' : 'free', ...(s.paid && { costNote: s.paid }),
    ...(ok && (s.img || s.photo !== false) && {
      photoUrl: w.photo.url,
      photoCredit: `${w.photo.artist || 'Wikimedia Commons'} · ${w.photo.license}`,
      photoCreditUrl: w.photo.page,
    }),
    ...(s.posts?.length && { posts: s.posts }),
    creator: HOUSE_CREATOR,
    source: 'curated', pin: 'approx', likes: 0, createdAt: '2026-12-08T00:00:00.000Z',
  });
}
writeFileSync(CACHE, JSON.stringify(cache, null, 1));
writeFileSync(new URL('../src/data/spots.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(report.join('\n'));
console.log(`\n${out.length} spots, ${out.filter((s) => s.photoUrl).length} with photo`);
