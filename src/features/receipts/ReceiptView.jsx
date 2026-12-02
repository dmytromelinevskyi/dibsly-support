import { useEffect, useRef, useState } from 'react';
import {
  receiptItems,
  receiptPart,
  fraction,
  myFee,
  mineGoods,
  goodsSum,
  clampTip,
} from './model.js';
import { fill } from './strings.js';
function stored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}
// The second tap on a marked item, as in the app (owner, 2026-12-02: «надо упрощать»): how many shared it, big tiles
// 1 … 8 with the friend's money under each, or how many of a line's units were theirs; «Не моє» unmarks it.
// A fee (service, delivery) asks the same, with «За моїми позиціями» on top — what it is until changed.
function ShareSheet({ item, share, byItems, onChoose, onClose, money, t }) {
  const isFee = byItems !== undefined,
    count = item.units || 8,
    many = item.units > 12,
    choice = (n) => (item.units ? { units: n } : { people: n }),
    chosen = (n) =>
      item.units
        ? share?.units === n
        : isFee
          ? share?.people === n
          : (share?.people || 1) === n && !share?.k,
    current = share?.units || 1;
  useEffect(() => {
    const close = (event) => event.key === 'Escape' && onClose();
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  }, [onClose]);
  return (
    <div className="sheet-back" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={item.name}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <button type="button" className="close" aria-label={t.close} onClick={onClose}>
            ×
          </button>
          <strong>
            {item.name} · {money(item.minor)}
          </strong>
        </div>
        <p className="muted">{isFee ? t.feeHowMany : item.units ? t.howManyMine : t.howMany}</p>
        {isFee ? (
          <button
            type="button"
            className={`tile byitems${share ? '' : ' on'}`}
            aria-pressed={!share}
            onClick={() => onChoose(null, true)}
          >
            <strong>{t.byItems}</strong>
            <span>{money(byItems)}</span>
          </button>
        ) : null}
        {many ? (
          <div className="stepper">
            <button
              type="button"
              className="round"
              aria-label="−"
              disabled={current <= 1}
              onClick={() => onChoose({ units: current - 1 }, false)}
            >
              −
            </button>
            <div>
              <strong>{fill(t.unitsOf, current, item.units)}</strong>
              <span className="muted">
                {money(Math.round((item.minor * current) / item.units))}
              </span>
            </div>
            <button
              type="button"
              className="round"
              aria-label="+"
              disabled={current >= item.units}
              onClick={() => onChoose({ units: current + 1 }, false)}
            >
              +
            </button>
          </div>
        ) : (
          <div className="tiles">
            {Array.from({ length: count }, (_, index) => index + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={`tile${chosen(n) ? ' on' : ''}`}
                aria-pressed={chosen(n)}
                onClick={() => onChoose(choice(n), true)}
              >
                <strong>{n}</strong>
                <span>
                  {!item.units && n === 1
                    ? t.onlyMe
                    : money(Math.round(item.minor * fraction(item, choice(n))))}
                </span>
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className="wide secondary"
          onClick={() => onChoose(isFee ? { none: true } : null, true)}
        >
          {t.notMine}
        </button>
      </div>
    </div>
  );
}
export default function ReceiptView({ receipt, t, lang }) {
  const key = 'dibsly-split3-' + (window.DIBSLY_SPLIT_CODE || location.hash.slice(1, 40));
  const items = receiptItems(receipt),
    goods = items.filter((item) => !item.fee),
    fees = items.filter((item) => item.fee),
    sum = items.reduce((value, item) => value + item.minor, 0),
    total = Number(receipt.t) || sum,
    paidTips = receipt.a === 1;
  const [shares, setShares] = useState(() => stored(key, {})),
    [feeShares, setFeeShares] = useState(() => stored(key + '-fees', {})),
    [sharing, setSharing] = useState(null),
    [tipMode, setTipMode] = useState(() =>
      stored(key + '-tipmode', 'percent') === 'amount' ? 'amount' : 'percent'
    ),
    [tip, setTip] = useState(() => clampTip(stored(key + '-tip', receipt.p))),
    [tipMinor, setTipMinor] = useState(() =>
      Math.max(0, Math.round(Number(stored(key + '-tipminor', 0)) || 0))
    ),
    [copied, setCopied] = useState(false),
    [copyFailed, setCopyFailed] = useState(false);
  const timer = useRef(null);
  const formatter = new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: /^[A-Z]{3}$/.test(receipt.c) ? receipt.c : 'UAH',
    }),
    money = (minor) => formatter.format(minor / 100);
  const base = receiptPart(items, shares, total, feeShares),
    goodsTotal = goodsSum(items),
    tips = paidTips
      ? 0
      : tipMode === 'amount'
        ? goodsTotal
          ? Math.round((tipMinor * mineGoods(items, shares)) / goodsTotal)
          : 0
        : Math.round((base * tip) / 100),
    part = base + tips;
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(shares));
      localStorage.setItem(key + '-fees', JSON.stringify(feeShares));
      localStorage.setItem(key + '-tipmode', JSON.stringify(tipMode));
      localStorage.setItem(key + '-tip', JSON.stringify(tip));
      localStorage.setItem(key + '-tipminor', JSON.stringify(tipMinor));
    } catch {}
  }, [key, shares, feeShares, tipMode, tip, tipMinor]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const setShare = (id, value) =>
    setShares((previous) => {
      const next = { ...previous };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });
  const setFeeShare = (id, value) =>
    setFeeShares((previous) => {
      const next = { ...previous };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });
  const tap = (item) => {
    if (shares[item.id]) setSharing(item);
    else setShare(item.id, item.units ? { units: 1 } : { people: 1 });
  };
  const tag = (item, share) =>
    share?.units && item.units
      ? fill(t.unitsOf, share.units, item.units)
      : share?.people > 1
        ? share.k > 1
          ? `${share.k}/${share.people}`
          : fill(t.shared, share.people)
        : '';
  async function copy() {
    const names = goods
      .filter((item) => shares[item.id])
      .map((item) => {
        const share = shares[item.id];
        return share.units
          ? `${item.name} ×${share.units}`
          : share.people > 1
            ? `${item.name} (1/${share.people})`
            : item.name;
      })
      .join(', ');
    const text =
      tips > 0 && tipMode === 'amount'
        ? fill(t.mineTipAmount, money(part), money(tips), names)
        : tips > 0
          ? fill(t.mineTip, money(part), tip, names)
          : fill(t.mine, money(part), names);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyFailed(false);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopyFailed(true);
    }
  }
  return (
    <>
      <section className="card head">
        {receipt.m ? <div className="merchant">{receipt.m}</div> : null}
        <div className="muted">{t.yours}</div>
        <div className="part" aria-live="polite">
          {money(part)}
        </div>
        <div className="muted">{fill(t.of, money(total))}</div>
        {sum > total * 1.02 ? (
          <div className="muted">{fill(t.bonus, money(sum - total), money(total))}</div>
        ) : null}
      </section>
      <p className="hint">{t.hint}</p>
      <section className="card list">
        {goods.map((item) => {
          const share = shares[item.id],
            mine = share ? Math.round(item.minor * fraction(item, share)) : null,
            label = tag(item, share);
          return (
            <button
              key={item.id}
              type="button"
              className={`item${share ? ' mine' : ''}`}
              aria-pressed={Boolean(share)}
              onClick={() => tap(item)}
            >
              <span className="check" aria-hidden="true">
                {share ? '✓' : ''}
              </span>
              <span className="name">
                {item.name}
                {item.qty && item.qty !== '1' ? <span className="qty"> × {item.qty}</span> : null}
                {label ? <span className="tag">{label}</span> : null}
              </span>
              <span className="amount">
                <span className={share ? 'strong' : ''}>{money(mine ?? item.minor)}</span>
                {mine !== null && mine !== item.minor ? (
                  <span className="of">{fill(t.of, money(item.minor))}</span>
                ) : null}
              </span>
            </button>
          );
        })}
        {fees.map((fee) => {
          const mine = myFee(items, shares, fee, feeShares),
            share = feeShares[fee.id],
            label =
              share?.people === 1
                ? t.onlyMe
                : share?.people > 1
                  ? fill(t.shared, share.people)
                  : '';
          return (
            <button
              key={fee.id}
              type="button"
              className={`item fee${mine > 0 ? ' mine' : ''}`}
              aria-pressed={mine > 0}
              onClick={() => setSharing(fee)}
            >
              <span className="check" aria-hidden="true">
                {mine > 0 ? '✓' : ''}
              </span>
              <span className="name">
                {fee.name}
                {label ? <span className="tag">{label}</span> : null}
              </span>
              <span className="amount">
                <span className={mine > 0 ? 'strong' : ''}>{money(mine)}</span>
                <span className="of">{fill(t.of, money(fee.minor))}</span>
              </span>
            </button>
          );
        })}
      </section>
      {fees.length ? <p className="hint">{paidTips ? t.paidTips : t.fees}</p> : null}
      {!paidTips ? (
        <section className="card">
          <div className="tiphead">
            <strong>{t.tips}</strong>
            <span className="tipamount">{tips > 0 ? '+' + money(tips) : ''}</span>
          </div>
          <div className="tipmode" role="radiogroup" aria-label={t.tips}>
            {['percent', 'amount'].map((mode) => (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={tipMode === mode}
                className={tipMode === mode ? 'on' : ''}
                onClick={() => setTipMode(mode)}
              >
                <span className="sym" aria-hidden="true">
                  {mode === 'amount' ? '¤' : '%'}
                </span>
                {mode === 'amount' ? t.amount : t.percent}
              </button>
            ))}
          </div>
          {tipMode === 'percent' ? (
            <label className="tipown">
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                value={tip || ''}
                placeholder={t.own}
                aria-label={t.own}
                onChange={(event) => setTip(clampTip(event.target.value))}
              />
              <span className="muted">%</span>
            </label>
          ) : (
            <label className="tipown">
              <input
                type="text"
                inputMode="decimal"
                aria-label={t.ownAmount}
                placeholder={t.ownAmount}
                defaultValue={tipMinor ? String(tipMinor / 100) : ''}
                onChange={(event) => {
                  const value = Number(
                    event.target.value.replace(',', '.').replace(/[^0-9.]/g, '')
                  );
                  setTipMinor(
                    Number.isFinite(value) ? Math.min(Math.round(value * 100), 100000000) : 0
                  );
                }}
              />
              <span className="muted">{receipt.c || ''}</span>
            </label>
          )}
          {sum && total > sum * 1.02 ? (
            <p className="muted note">{fill(t.inReceipt, money(total - sum))}</p>
          ) : null}
        </section>
      ) : null}
      <p className="muted footer">
        {t.made} <a href="https://dibslyapp.com/">Dibsly</a>
      </p>
      <div className="bar">
        <div className="bar-inner">
          <div className="bar-part">
            <span>{t.yours}</span>
            <strong>{money(part)}</strong>
          </div>
          <button className="primary" type="button" onClick={copy} disabled={!part}>
            {copied ? t.copied : t.copy}
          </button>
        </div>
        {copyFailed ? <p role="status">{t.clipboard}</p> : null}
      </div>
      {sharing ? (
        <ShareSheet
          item={sharing}
          share={sharing.fee ? feeShares[sharing.id] : shares[sharing.id]}
          byItems={sharing.fee ? myFee(items, shares, sharing) : undefined}
          money={money}
          t={t}
          onClose={() => setSharing(null)}
          onChoose={(value, close) => {
            if (sharing.fee) setFeeShare(sharing.id, value);
            else setShare(sharing.id, value);
            if (close) setSharing(null);
          }}
        />
      ) : null}
    </>
  );
}
