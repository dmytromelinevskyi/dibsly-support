import { useState } from 'react';
import { STORE_URL } from '../components/site/Header.jsx';
import IPhoneFrame from '../components/device/IPhoneFrame.jsx';
import Icon from '../components/site/Icon.jsx';
import '../styles/premium.css';

const picture = (lang, name) => `/assets/premium/${lang}-${name}.webp`;

function Notification({ item }) {
  return (
    <div className="pm-note">
      <img src="/assets/brand/apple-touch-icon.png" alt="" width="42" height="42" />
      <div>
        <b>
          {item.title} <span>{item.when}</span>
        </b>
        <p>{item.line}</p>
        <p className="source">{item.source}</p>
      </div>
    </div>
  );
}

/** The price: for one person or a family, a year or a month; the command opens the App Store. */
function Offer({ offer, family, onFamily }) {
  const [plan, setPlan] = useState(0);
  const plans = family ? offer.plans.family : offer.plans.me;
  return (
    <div className="pm-offer">
      <div className="pm-who" role="group" aria-label={offer.label}>
        <button type="button" aria-pressed={!family} onClick={() => onFamily(false)}>
          {offer.me}
        </button>
        <button type="button" aria-pressed={family} onClick={() => onFamily(true)}>
          {offer.family} <span>· {offer.people}</span>
        </button>
      </div>
      <div className="pm-plans">
        {plans.map((item, index) => (
          <button
            type="button"
            key={item.name}
            aria-pressed={plan === index}
            onClick={() => setPlan(index)}
          >
            <span className="name">{item.name}</span>
            <b>{item.price}</b>
            <span className="note">{item.note}</span>
          </button>
        ))}
      </div>
      <a className="pm-buy" href={STORE_URL} target="_blank" rel="noopener">
        <Icon name="apple" />
        {offer.button}
      </a>
      <p>{offer.how}</p>
      <p className="quiet">{offer.country}</p>
    </div>
  );
}

function Visual({ feature, copy, lang }) {
  if (feature.visual === 'notifications')
    return (
      <div className="pm-visual notes" aria-hidden="true">
        {copy.notifications.map((item) => (
          <Notification key={item.line} item={item} />
        ))}
      </div>
    );
  if (feature.visual === 'talk')
    return (
      <div className="pm-visual talk" aria-hidden="true">
        {feature.talk.map(([who, text]) => (
          <p key={text} className={who}>
            {text}
          </p>
        ))}
      </div>
    );
  if (feature.visual === 'mac')
    return (
      <figure className="pm-visual mac">
        <img
          src={picture(lang, 'mac')}
          alt={feature.alt}
          width="1440"
          height="900"
          loading="lazy"
          decoding="async"
        />
      </figure>
    );
  return (
    <div className="pm-visual phone-visual">
      <IPhoneFrame>
        <img
          src={picture(lang, feature.visual)}
          alt={feature.alt}
          width="750"
          height="1631"
          loading="lazy"
          decoding="async"
        />
      </IPhoneFrame>
    </div>
  );
}

function Cell({ value, copy }) {
  if (value === true)
    return (
      <td className="yes">
        <svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label={copy.yes}>
          <path
            d="m5 12.5 4.5 4.5L19 7.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </td>
    );
  if (value === false)
    return (
      <td className="no">
        <span className="sr">{copy.no}</span>
        <i aria-hidden="true" />
      </td>
    );
  return <td>{value}</td>;
}

/**
 * dibslyapp.com/premium(-uk): Dibsly Premium in full (owner, 2026-12-12: «отдельной страницей») — the price for one
 * and for a family, the five big features each with its own picture, the limits, the family, the free week, the free
 * plan beside Premium and the questions. Words and numbers: content/premium.js.
 */
export default function PremiumPage({ data }) {
  const { copy, lang } = data;
  const [family, setFamily] = useState(false);
  return (
    <main id="main" className="premium-page">
      <section className="pm-hero">
        <div className="pm-wrap">
          <div className="pm-hero-copy">
            <p className="pm-kicker">{copy.kicker}</p>
            <h1>
              {copy.title[0]} <span>{copy.title[1]}</span>
            </h1>
            <p className="pm-lead">{copy.lead}</p>
            <Offer offer={copy.offer} family={family} onFamily={setFamily} />
          </div>
          <div className="pm-hero-phone">
            <IPhoneFrame>
              <img
                src={picture(lang, 'talk')}
                alt={copy.phoneAlt}
                width="750"
                height="1631"
                fetchPriority="high"
              />
            </IPhoneFrame>
            <Notification item={copy.notifications[0]} />
          </div>
        </div>
      </section>

      <section className="pm-features">
        <div className="pm-wrap">
          {copy.features.map((feature) => (
            <article key={feature.id} id={feature.id} className={`pm-feature ${feature.visual}`}>
              <div className="pm-words">
                <h2>{feature.title}</h2>
                <p>{feature.text}</p>
                {feature.fact && (
                  <p className="pm-fact">
                    <b>{feature.fact[0]}</b> {feature.fact[1]}
                  </p>
                )}
              </div>
              <Visual feature={feature} copy={copy} lang={lang} />
            </article>
          ))}
        </div>
      </section>

      <section className="pm-more">
        <div className="pm-wrap">
          <h2>{copy.more.title}</h2>
          <ul>
            {copy.more.items.map(([number, title, text]) => (
              <li key={title}>
                <b>{number}</b>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <dl>
            {copy.more.rest.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pm-family" id="family">
        <div className="pm-wrap">
          <div className="pm-family-card">
            <div>
              <p className="pm-kicker">{copy.family.kicker}</p>
              <h2>{copy.family.title}</h2>
              <p className="text">{copy.family.text}</p>
              <p className="price">{copy.family.price}</p>
            </div>
            <div>
              <ul className="pm-seats">
                {copy.family.seats.map((name) => (
                  <li key={name}>
                    <i aria-hidden="true">{name[0]}</i>
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
              <dl>
                {copy.family.points.map(([title, text]) => (
                  <div key={title}>
                    <dt>{title}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="pm-trial" id="trial">
        <div className="pm-wrap">
          <h2>{copy.trial.title}</h2>
          <ol>
            {copy.trial.days.map(([day, text]) => (
              <li key={day}>
                <b>{day}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="note">{copy.trial.note}</p>
        </div>
      </section>

      <section className="pm-table" id="compare">
        <div className="pm-wrap">
          <h2>{copy.table.title}</h2>
          <table>
            <thead>
              <tr>
                <td />
                <th scope="col">{copy.table.free}</th>
                <th scope="col">{copy.table.premium}</th>
              </tr>
            </thead>
            {copy.table.groups.map(([title, rows]) => (
              <tbody key={title}>
                <tr className="group">
                  <th scope="colgroup" colSpan="3">
                    {title}
                  </th>
                </tr>
                {rows.map(([name, free, premium]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <Cell value={free} copy={copy.table} />
                    <Cell value={premium} copy={copy.table} />
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section className="pm-faq" id="questions">
        <div className="pm-wrap">
          <h2>{copy.faq.title}</h2>
          <div>
            {copy.faq.items.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pm-end">
        <div className="pm-wrap">
          <h2>{copy.end.title}</h2>
          <a className="pm-buy" href={STORE_URL} target="_blank" rel="noopener">
            <Icon name="apple" />
            {copy.offer.button}
          </a>
          <a className="pm-link" href={copy.end.moreLink}>
            {copy.end.more} <Icon name="arrow" />
          </a>
        </div>
      </section>
    </main>
  );
}
