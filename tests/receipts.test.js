import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import {
  receiptItems,
  fraction,
  receiptPart,
  myFee,
  decodeReceipt,
} from '../src/features/receipts/model.js';
test('a counted item and multiple shares preserve the original fraction rules', () => {
  assert.equal(fraction({ units: 3 }, { units: 1 }), 1 / 3);
  assert.equal(fraction({}, { people: 5, k: 2 }), 2 / 5);
});
test('discounts stay with the payer while added service follows the selected part', () => {
  const items = receiptItems({
    i: [
      ['Pasta', 1000, '1'],
      ['Lemonade', 900, '3'],
    ],
  });
  const shares = { 0: { people: 2 }, 1: { units: 1 } };
  assert.equal(receiptPart(items, shares, 1900), 800);
  assert.equal(receiptPart(items, shares, 1500), 800);
  assert.equal(receiptPart(items, shares, 2090), 880);
});
test("fees follow the person's items and a fee's quantity is never units", () => {
  const items = receiptItems({
    i: [
      ['Pasta', 1000, '1'],
      ['Steak', 3000, '1'],
      ['Service', 400, '82', 1],
    ],
  });
  assert.equal(items[2].units, 0);
  assert.equal(items[2].qty, '');
  assert.equal(receiptPart(items, { 0: { people: 1 } }, 4400), 1100);
  assert.equal(myFee(items, { 0: { people: 1 } }, items[2]), 100);
  assert.equal(receiptPart(items, { 2: { people: 1 } }, 4400), 0);
  // A fee shared by hand: half the service, or none of it.
  assert.equal(myFee(items, { 0: { people: 1 } }, items[2], { 2: { people: 2 } }), 200);
  assert.equal(receiptPart(items, { 0: { people: 1 } }, 4400, { 2: { people: 2 } }), 1200);
  assert.equal(receiptPart(items, { 0: { people: 1 } }, 4400, { 2: { none: true } }), 1000);
});
test('existing v1 deflated receipt links decode without network access', async () => {
  const receipt = {
    v: 1,
    c: 'UAH',
    m: 'Demo',
    t: 2100,
    n: 4,
    a: 1,
    i: [
      ['Dinner', 2000, '1'],
      ['Paid tips', 100, '1', 1],
    ],
  };
  const fragment = deflateRawSync(JSON.stringify(receipt)).toString('base64url');
  assert.deepEqual(await decodeReceipt(fragment), receipt);
  const items = receiptItems(receipt);
  assert.equal(receiptPart(items, { 0: { people: 4 } }, 2100), 525);
  await assert.rejects(() =>
    decodeReceipt(deflateRawSync(JSON.stringify({ v: 2, i: [] })).toString('base64url'))
  );
});
