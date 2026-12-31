import { SHOP, EXCLUDE_TAGS, SHIPPING, DISPATCH_WORKDAYS, BRANDS, CATEGORY_RULES } from './config.mjs';

export const esc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function category(type, title) {
  for (const r of CATEGORY_RULES[type] ?? []) {
    if (typeof r === 'string') return r;
    if (r[0].test(title)) return r[1];
  }
  return null;
}

export function ean13(raw) {
  let c = String(raw ?? '').trim();
  if (/^\d{12}$/.test(c)) c = '0' + c;               // UPC-A je EAN-13 s nulou na začátku
  if (!/^\d{13}$/.test(c)) return null;
  const sum = [...c.slice(0, 12)].reduce((a, d, i) => a + d * (i % 2 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === +c[12] ? c : null;
}

export const calendarDays = workdays => Math.ceil(workdays * 7 / 5);

export function text(html) {
  return String(html ?? '')
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(p|li|h\d|br|div|tr|ul|td|th)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n\s*/g, '\n').trim();
}

export function items(products, barcodes = {}) {
  const out = [], skipped = [];
  for (const p of products) {
    if (p.tags.some(t => EXCLUDE_TAGS.includes(t))) continue;
    const live = p.variants.filter(v => v.available);
    if (!live.length) { skipped.push(`vyprodáno: ${p.title}`); continue; }
    const cat = category(p.product_type, p.title);
    if (!cat) { skipped.push(`BEZ KATEGORIE (${p.product_type}): ${p.title}`); continue; }
    const multi = p.variants.length > 1;
    const days = calendarDays(DISPATCH_WORKDAYS[p.vendor] ?? DISPATCH_WORKDAYS.default);
    for (const v of live) {
      const params = p.options.map((o, i) => [o.name, v[`option${i + 1}`]]).filter(([n, x]) => n !== 'Title' && x);
      let name = p.title.replace(/®/g, '');
      const brand = BRANDS[p.vendor] ?? p.vendor;       // Heureka vyžaduje výrobce v názvu
      if (!name.toLowerCase().includes(brand.toLowerCase())) name = `${brand} ${brand.startsWith("Montessori") ? name.replace(/^Montessori /, "") : name}`;
      if (multi) name = name.replace(/,? 3 velikosti/, '').replace(/ \(velikost S a M\)/, '') + ' – ' + params.map(x => x[1]).join(', ');
      const main = (v.featured_image ?? p.images[0])?.src;
      const price = Number(v.price);
      out.push({
        ITEM_ID: v.id, PRODUCTNAME: name.replace(/\s+/g, ' ').trim(), DESCRIPTION: text(p.body_html),
        URL: `${SHOP}/products/${p.handle}` + (multi ? `?variant=${v.id}` : ''),
        IMGURL: main, IMGURL_ALTERNATIVE: p.images.map(i => i.src).filter(s => s !== main).slice(0, 10),
        PRICE_VAT: price, VAT: 21, MANUFACTURER: brand, CATEGORYTEXT: 'Heureka.cz | ' + cat,
        EAN: ean13(barcodes[v.id]), DELIVERY_DATE: days, ITEMGROUP_ID: multi ? p.id : null, PARAM: params,
        DELIVERY: { id: SHIPPING.id, price: price >= SHIPPING.freeFrom ? 0 : SHIPPING.price },
      });
    }
  }
  return { out, skipped };
}

// Pravidla podle https://heureka.github.io/xml-feed-specs (stav 31. 12. 2026).
export function validate(list) {
  const errs = [], ids = new Set(), urls = new Set();
  for (const i of list) {
    const e = m => errs.push({ id: i.ITEM_ID, m });
    if (!/^[a-zA-Z0-9_-]{1,36}$/.test(i.ITEM_ID)) e('ITEM_ID');
    if (ids.has(i.ITEM_ID)) e('duplicitní ITEM_ID'); ids.add(i.ITEM_ID);
    if (urls.has(i.URL)) e('duplicitní URL'); urls.add(i.URL);
    if (!i.PRODUCTNAME || i.PRODUCTNAME.length > 200) e('PRODUCTNAME');
    if (!/^https?:\/\/\S{1,290}$/.test(i.URL)) e('URL');
    for (const u of [i.IMGURL, ...i.IMGURL_ALTERNATIVE]) if (!/^https?:\/\/\S{1,245}$/.test(u ?? '')) e('IMGURL ' + u);
    if (!(i.PRICE_VAT > 0) || !/^\d+(\.\d{1,2})?$/.test(i.PRICE_VAT)) e('PRICE_VAT');
    if (!/^Heureka\.cz \|.*/.test(i.CATEGORYTEXT) || i.CATEGORYTEXT.length > 255) e('CATEGORYTEXT');
    if (!(Number.isInteger(i.DELIVERY_DATE) && i.DELIVERY_DATE >= 1 && i.DELIVERY_DATE <= 999)) e('DELIVERY_DATE');
    if (i.EAN && !/^\d{13}$/.test(i.EAN)) e('EAN');
    if (i.ITEMGROUP_ID && !/^[a-zA-Z0-9_-]{1,36}$/.test(i.ITEMGROUP_ID)) e('ITEMGROUP_ID');
    if (i.PARAM.some(([n, v]) => !n || !v)) e('PARAM');
  }
  return errs;
}

export function xml(list) {
  const t = (k, v) => v === null || v === undefined || v === '' ? '' : `    <${k}>${esc(v)}</${k}>\n`;
  return '<?xml version="1.0" encoding="UTF-8"?>\n<SHOP>\n' + list.map(i => '  <SHOPITEM>\n'
    + ['ITEM_ID', 'PRODUCTNAME', 'DESCRIPTION', 'URL', 'IMGURL'].map(k => t(k, i[k])).join('')
    + i.IMGURL_ALTERNATIVE.map(u => t('IMGURL_ALTERNATIVE', u)).join('')
    + ['PRICE_VAT', 'VAT', 'MANUFACTURER', 'CATEGORYTEXT', 'EAN', 'DELIVERY_DATE', 'ITEMGROUP_ID'].map(k => t(k, i[k])).join('')
    + i.PARAM.map(([n, v]) => `    <PARAM><PARAM_NAME>${esc(n)}</PARAM_NAME><VAL>${esc(v)}</VAL></PARAM>\n`).join('')
    + `    <DELIVERY><DELIVERY_ID>${i.DELIVERY.id}</DELIVERY_ID><DELIVERY_PRICE>${i.DELIVERY.price}</DELIVERY_PRICE></DELIVERY>\n`
    + '  </SHOPITEM>\n').join('') + '</SHOP>\n';
}
