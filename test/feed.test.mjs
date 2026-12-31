import test from 'node:test';
import assert from 'node:assert/strict';
import { items, validate, xml, ean13, category, calendarDays } from '../feed.mjs';

const v = (id, o, x = {}) => ({ id, option1: o, available: true, price: '899.00', featured_image: null, ...x });
const p = (x = {}) => ({ id: 1, handle: 'a', title: 'IGLU Soft Play® Pěnový blok A & B', vendor: 'IGLU', product_type: 'Pěnové hrací sestavy', tags: [], body_html: '<p>Text <b>a</b></p><ul><li>bod</li></ul>', images: [{ src: 'https://cdn/x.jpg' }], options: [{ name: 'Title' }], variants: [v(11, 'Default Title')], ...x });

test('jednoduchý produkt', () => {
  const { out } = items([p()], { 11: '5906850112212' });
  assert.equal(out[0].PRODUCTNAME, 'IGLU Soft Play Pěnový blok A & B');
  assert.equal(out[0].ITEMGROUP_ID, null);
  assert.equal(out[0].EAN, '5906850112212');
  assert.equal(out[0].DELIVERY.price, 149);
  assert.deepEqual(validate(out), []);
  assert.match(xml(out), /A &amp; B/);
});
test('no-ads a vyprodané se vynechá', () => {
  assert.equal(items([p({ tags: ['no-ads'] }), p({ variants: [v(1, 'x', { available: false })] })]).out.length, 0);
});
test('varianty: skupina, parametr, vlastní URL, doprava zdarma', () => {
  const { out } = items([p({ options: [{ name: 'Velikost' }], variants: [v(1, 'Malý'), v(2, 'Velký', { price: '2999.00' })] })]);
  assert.equal(out[1].ITEMGROUP_ID, 1);
  assert.deepEqual(out[1].PARAM, [['Velikost', 'Velký']]);
  assert.match(out[1].URL, /variant=2$/);
  assert.equal(out[1].DELIVERY.price, 0);
  assert.deepEqual(validate(out), []);
});
test('EAN', () => { assert.equal(ean13('5906850112213'), null); assert.equal(ean13(''), null); assert.equal(ean13('036000291452'), '0036000291452'); });
test('kategorie a dny', () => {
  assert.match(category('Dětské sedačky a pufy', 'Sedací vak Sako'), /Sedací vaky/);
  assert.equal(category('Neznámý', 'x'), null);
  assert.equal(calendarDays(8), 12);
});
test('výrobce v názvu jen jednou, dny do odeslání', () => {
  const { out } = items([p({ vendor: 'Ette Tete', title: 'TULLA židle' }), p({ vendor: 'MeowBaby', title: 'MeowBaby® Pohovka' })]);
  assert.equal(out[0].PRODUCTNAME, 'Ette Tete TULLA židle');
  assert.equal(out[0].DELIVERY_DATE, 7);
  assert.equal(out[1].PRODUCTNAME, 'MeowBaby Pohovka');
  assert.equal(out[1].DELIVERY_DATE, 40);
});
test('chyby se poznají', () => { const { out } = items([p(), p()]); assert.ok(validate(out).some(e => /duplicitní/.test(e.m))); });
