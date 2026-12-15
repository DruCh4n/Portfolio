import { esc, num, pct } from './format';
import { FX, GOLD, SILVER } from './prices';
import type { QuoteMap } from './types';
import { perGram } from './valuation';

/** Popular tickers shown in the landing page's live strip. */
export const LANDING_TICKERS = ['BBCA.JK', 'BBRI.JK', 'BMRI.JK', 'TLKM.JK', 'ASII.JK', 'AAPL', 'NVDA', 'MSFT', 'GOOGL'];

const svg = (d: string, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  logo: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 17V9M13 17V5M18 17v-6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  cloudOff: '<path d="m2 2 20 20M6 6a6 6 0 0 0 0 12h11M20.5 15.5A4.5 4.5 0 0 0 17 8h-.5A7 7 0 0 0 9.3 5.3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/>',
};

interface Tick { label: string; value: string; chg: number | null }

function ticks(q: QuoteMap): Tick[] {
  const ch = (s: string) => (q[s] && q[s].prev ? ((q[s].price - q[s].prev) / q[s].prev) * 100 : null);
  const fx = q[FX]?.price, fxPrev = q[FX]?.prev ?? fx;
  const metal = (s: string, label: string): Tick => {
    const x = q[s];
    if (!x || !fx || !fxPrev) return { label, value: '—', chg: null };
    const now = perGram(x.price, fx, 0), before = perGram(x.prev, fxPrev, 0);
    return { label, value: `Rp ${num(now)}/g`, chg: ((now - before) / before) * 100 };
  };
  const out: Tick[] = [
    { label: 'IHSG', value: q['^JKSE'] ? num(q['^JKSE'].price, 2) : '—', chg: ch('^JKSE') },
    { label: 'S&P 500', value: q['^GSPC'] ? num(q['^GSPC'].price, 2) : '—', chg: ch('^GSPC') },
    { label: 'USD/IDR', value: fx ? `Rp ${num(fx)}` : '—', chg: ch(FX) },
    metal(GOLD, 'Gold'),
    metal(SILVER, 'Silver'),
  ];
  for (const s of LANDING_TICKERS) {
    const x = q[s];
    out.push({ label: s.replace('.JK', ''), value: x ? (x.currency === 'USD' ? `$${num(x.price, 2)}` : `Rp ${num(x.price)}`) : '—', chg: ch(s) });
  }
  return out;
}

export function tickerItems(q: QuoteMap): string {
  const items = ticks(q).map((t) => {
    const c = t.chg == null ? 'flat' : t.chg >= 0 ? 'up' : 'down';
    return `<span class="tk"><b>${esc(t.label)}</b><span>${t.value}</span><em class="${c}">${t.chg == null ? '' : `${t.chg >= 0 ? '▲' : '▼'} ${pct(Math.abs(t.chg), 2, false)}`}</em></span>`;
  }).join('');
  return items + items;
}

function tickerStrip(q: QuoteMap): string {
  // Items are rendered twice so the CSS marquee loops seamlessly.
  return `<div class="ticker" aria-label="Live market prices"><span class="live-tag"><i></i>LIVE</span><div class="tk-viewport"><div class="tk-track">${tickerItems(q)}</div></div></div>`;
}

/** Values in the hero's floating cards, refreshed in place with the ticker. */
export function liveBits(q: QuoteMap): Record<string, string> {
  return {
    gold: q[GOLD] && q[FX] ? `Rp ${num(perGram(q[GOLD].price, q[FX].price, 0))}` : '…',
    bbca: q['BBCA.JK'] ? `Rp ${num(q['BBCA.JK'].price * 100)}` : '…',
  };
}

export function landing(q: QuoteMap, hasHoldings: boolean): string {
  const { gold, bbca } = liveBits(q);
  const open = hasHoldings ? 'Open my dashboard' : 'Start tracking — free';
  return `
  <div class="lp" data-h="${hasHoldings}">
    <nav class="lp-nav">
      <a class="lp-brand" href="#/"><span class="logo">${svg(IC.logo)}</span>Portofolio</a>
      <div class="lp-links"><a href="#assets">Assets</a><a href="#features">Features</a><a href="#how">How it works</a></div>
      <a class="btn primary" href="#/app">${hasHoldings ? 'Dashboard' : 'Get started'}${svg(IC.arrow)}</a>
    </nav>

    <header class="hero">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-copy">
        <span class="eyebrow"><i></i>Free · No sign-up · Your data stays on your phone</span>
        <h1>Your whole net worth.<br><span class="grad">Live.</span></h1>
        <p>Indonesian &amp; US stocks, government bonds, gold, silver and cash — in one beautiful dashboard that re-prices everything you own as the market moves.</p>
        <div class="hero-cta">
          <a class="btn primary lg" href="#/app">${open}${svg(IC.arrow)}</a>
          ${hasHoldings ? '' : '<a class="btn lg ghost-dark" href="#/app" data-act="demo">See a live demo</a>'}
        </div>
        <ul class="hero-proof"><li><b>6</b> asset classes</li><li><b>15 s</b> refresh</li><li><b>0</b> accounts needed</li></ul>
      </div>
      <div class="hero-visual">
        <div class="browser">
          <div class="browser-bar"><i></i><i></i><i></i><span>portofolio · dashboard</span></div>
          <img src="./preview.png" alt="Portofolio dashboard showing net worth, holdings and charts" width="1440" height="900" loading="eager">
        </div>
        <div class="float f1"><span class="muted">1 lot BBCA</span><b data-live="bbca">${bbca}</b><em class="up">● live</em></div>
        <div class="float f2"><span class="muted">Gold / gram</span><b data-live="gold">${gold}</b><em class="up">● live</em></div>
        <div class="float f3"><span class="muted">Today · demo</span><b class="pos">+Rp 395,041</b><em class="up">▲ 0.31%</em></div>
      </div>
    </header>

    ${tickerStrip(q)}

    <section class="lp-sec" id="assets">
      <p class="kicker">Everything you own</p>
      <h2>One place for every rupiah</h2>
      <div class="assets">
        <article class="asset-card"><span class="sw c-idx"></span><h3>Indonesian stocks</h3><p>Type <code>BBCA</code> and your lots. Valued at the live IDX price × 100 shares per lot.</p></article>
        <article class="asset-card"><span class="sw c-us"></span><h3>US stocks &amp; ETFs</h3><p>Fractional shares welcome. Converted to rupiah at the live USD/IDR rate.</p></article>
        <article class="asset-card"><span class="sw c-bond"></span><h3>Government bonds</h3><p>FR, ORI, SR, ST, SBR — face value, coupon and maturity, with yearly income.</p></article>
        <article class="asset-card"><span class="sw c-gold"></span><h3>Gold</h3><p>Grams × live spot per gram, with an optional Antam premium or buyback adjustment.</p></article>
        <article class="asset-card"><span class="sw c-silver"></span><h3>Silver</h3><p>Same live per-gram pricing as gold, adjustable to your dealer's price.</p></article>
        <article class="asset-card"><span class="sw c-cash"></span><h3>Cash</h3><p>Savings, e-wallets, deposits — in IDR or USD, the dollar part moving with the rate.</p></article>
      </div>
    </section>

    <section class="lp-sec alt" id="features">
      <p class="kicker">Built for daily check-ins</p>
      <h2>See where you stand in two seconds</h2>
      <div class="features">
        <article>${svg(IC.bolt, 'feat')}<h3>Live prices</h3><p>Refreshes every 15 seconds to 5 minutes while open, with a flash on every price change.</p></article>
        <article>${svg(IC.chart, 'feat')}<h3>Real insight</h3><p>Net-worth history, daily gain/loss without deposits, allocation by class and by account, today's movers.</p></article>
        <article>${svg(IC.lock, 'feat')}<h3>Private by design</h3><p>No account, no server. Your holdings live only in your browser. Hide amounts with one tap.</p></article>
        <article>${svg(IC.phone, 'feat')}<h3>Install like an app</h3><p>Add it to your Home Screen on iPhone or Android. Full screen, no app store.</p></article>
        <article>${svg(IC.cloudOff, 'feat')}<h3>Works offline</h3><p>No signal? It opens anyway with the last known prices, and catches up when you're back.</p></article>
        <article>${svg(IC.file, 'feat')}<h3>Your data, portable</h3><p>Export a backup file anytime and import it on another device.</p></article>
      </div>
    </section>

    <section class="lp-sec" id="how">
      <p class="kicker">How it works</p>
      <h2>Up and running in a minute</h2>
      <ol class="steps">
        <li><span>1</span><h3>Add what you own</h3><p>Ticker and lots, grams of gold, bond series, bank balance.</p></li>
        <li><span>2</span><h3>Prices flow in</h3><p>Every holding is re-valued at the latest market price, automatically.</p></li>
        <li><span>3</span><h3>Watch it grow</h3><p>Your history builds day by day toward the goal you set.</p></li>
      </ol>
    </section>

    <section class="cta-band">
      <h2>Know your net worth. Right now.</h2>
      <p>Free forever. Nothing to sign up for.</p>
      <a class="btn primary lg" href="#/app">${open}${svg(IC.arrow)}</a>
    </section>

    <footer class="lp-foot">
      <span class="lp-brand small"><span class="logo">${svg(IC.logo)}</span>Portofolio</span>
      <span class="muted">Prices from Yahoo Finance, gold-api.com and open.er-api.com. IDX quotes may be delayed. Not investment advice.</span>
    </footer>
  </div>`;
}
