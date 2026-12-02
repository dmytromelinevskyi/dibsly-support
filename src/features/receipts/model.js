export const clampTip = (value) => Math.min(Math.max(Math.round(Number(value) || 0), 0), 100);
// A fee's quantity is never units: «Обслуговування ×82» is not 82 parts (owner, 2026-12-02: «undefined/82»).
export function receiptItems(receipt) {
  return (receipt.i || [])
    .map((row, id) => {
      const qty = String(row[2] || ''),
        fee = row[3] === 1,
        count = /^\d+$/.test(qty.trim()) ? Number(qty) : 0;
      return {
        id,
        name: String(row[0] || ''),
        minor: Number(row[1]) || 0,
        qty: fee ? '' : qty,
        units: !fee && count > 1 && count <= 999 ? count : 0,
        fee,
      };
    })
    .filter((item) => item.minor > 0);
}
export function fraction(item, share) {
  if (!share) return 0;
  if (share.units) return item.units ? Math.min(share.units, item.units) / item.units : 1;
  return share.people ? Math.min(share.k || 1, share.people) / share.people : 0;
}
// The person's items at the receipt's prices, without the fees.
export function mineGoods(items, shares) {
  return items
    .filter((item) => !item.fee)
    .reduce((value, item) => value + item.minor * fraction(item, shares[item.id]), 0);
}
export const goodsSum = (items) =>
  items.filter((item) => !item.fee).reduce((value, item) => value + item.minor, 0);
// Fees (service, delivery, the tips the sharer paid) follow the person's items, as in the app (owner, 2026-12-02);
// discounts stay with the payer, anything added above the items follows the part. A fee shared by hand is in
// `feeShares` ({ people: n } = one of n, { none: true } = not theirs; owner, the same day: «не могу выделить
// обслуговывание и выбрать свою сумму»).
export function receiptPart(items, shares, total, feeShares = {}) {
  const sum = items.reduce((value, item) => value + item.minor, 0),
    goods = goodsSum(items);
  if (!sum || !goods) return 0;
  const mine = mineGoods(items, shares),
    fees = items
      .filter((item) => item.fee)
      .reduce((value, fee) => value + feeExact(fee, mine, goods, feeShares[fee.id]), 0);
  return Math.round((mine + fees) * Math.max(total / sum, 1));
}
export function myFee(items, shares, fee, feeShares = {}) {
  const goods = goodsSum(items);
  return goods ? Math.round(feeExact(fee, mineGoods(items, shares), goods, feeShares[fee.id])) : 0;
}
function feeExact(fee, mine, goods, share) {
  if (share) return fee.minor * fraction(fee, share);
  return (fee.minor * mine) / goods;
}
export async function decodeReceipt(fragment) {
  let base64 = fragment.replace(/-/g, '+').replace(/_/g, '/');
  base64 += '='.repeat((4 - (base64.length % 4)) % 4);
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const receipt = JSON.parse(await new Response(stream).text());
  if (!receipt || receipt.v !== 1 || !Array.isArray(receipt.i)) throw Error('Invalid receipt');
  return receipt;
}
