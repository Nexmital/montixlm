// node build.mjs [výstup] [--sample N]   Potřebuje jen Node 20+, žádné balíčky ani klíče.
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { SHOP } from './config.mjs';
import { items, validate, xml } from './feed.mjs';

const args = process.argv.slice(2);
const si = args.indexOf('--sample');
const sample = si >= 0 ? Number(args.splice(si, 2)[1]) : 0;
const file = args[0] ?? 'docs/heureka.xml';

async function get(url, init) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { ...init, signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
      return await r.json();
    } catch (e) { if (n >= 4) throw e; await new Promise(f => setTimeout(f, n * 5000)); }
  }
}

const products = [];
for (let page = 1; ; page++) {
  const { products: batch } = await get(`${SHOP}/products.json?limit=250&page=${page}`);
  products.push(...batch);
  if (batch.length < 250) break;
}

const barcodes = {};
for (let after = null; ;) {
  const query = 'query($a:String){products(first:100,after:$a){pageInfo{hasNextPage endCursor} nodes{variants(first:100){nodes{id barcode}}}}}';
  const j = await get(`${SHOP}/api/2026-01/graphql.json`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables: { a: after } }) });
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  for (const p of j.data.products.nodes) for (const v of p.variants.nodes) barcodes[v.id.split('/').pop()] = v.barcode;
  if (!j.data.products.pageInfo.hasNextPage) break;
  after = j.data.products.pageInfo.endCursor;
}

let { out, skipped } = items(products, barcodes);
if (sample) {                                          // pár kusů z každé značky
  const seen = {};
  out = out.filter(i => (seen[i.MANUFACTURER] = (seen[i.MANUFACTURER] ?? 0) + 1) <= sample);
}
const errs = validate(out);
for (const e of errs) console.error('CHYBA', e.id, e.m);
for (const s of skipped) if (s.startsWith('BEZ')) console.warn(s);
if (errs.length) process.exit(1);

// Pojistka: když by feed najednou ztratil přes třetinu položek, radši nechat starý.
const old = await readFile(file, 'utf8').then(s => s.split('<SHOPITEM>').length - 1, () => 0);
if (!process.env.FORCE && out.length < old * 0.67) { console.error(`Položky klesly z ${old} na ${out.length}, feed nepřepisuji.`); process.exit(1); }
await mkdir(dirname(file), { recursive: true });
await writeFile(file, xml(out));
console.log(`${out.length} položek, ${out.filter(i => i.EAN).length} s EAN, ${skipped.length} produktů vynecháno -> ${file}`);
