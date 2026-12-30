"use client";
// The closed trades of a wallet the user pasted: what they came to, and the habits that stand out from chance. The report
// comes from the server without the address (lib/lab/wallet.ts).
import { count, day, dollars, tone } from "./format";
import { between, held, sorted, type WalletReport } from "@/lib/lab/habits";
import s from "./LabCard.module.css";

function Stat({ label, children, value }: { readonly label: string; readonly children: React.ReactNode; readonly value?: number }) {
  return <div className={s.stat}><dt className={s.label}>{label}</dt><dd className={s.figure} data-tone={value === undefined ? undefined : tone(value)}>{children}</dd></div>;
}

export function WalletCard({ data }: { readonly data: WalletReport }) {
  const f = data.figures, h = data.habits;
  if (!f) return null;
  const said = h ? sorted(h) : null, checked = h?.checks.some((c) => c.enough) ?? false;
  return (
    <article className={s.card} aria-label="Wallet report">
      <header className={s.head}>
        <span className={s.eyebrow}>Sigma Lab</span>
        <h3 className={s.name}>Trading habits of this wallet</h3>
        <span className={s.from}>Phoenix, read {day(data.readAt)}</span>
      </header>

      <section className={s.block} aria-label="Result">
        <div className={s.headline}>
          <span className={s.tag}>After fees</span>
          <strong className={s.big} data-tone={tone(f.netUsd)}>{dollars(f.netUsd)}</strong>
          <span className={s.quiet}>{data.older ? "latest " : ""}{count(f.trades, "closed trade")} in {count(f.markets, "market")}, {between(f.from, f.to)}</span>
        </div>
        <dl className={s.stats}>
          <Stat label="Before fees" value={f.beforeFeesUsd}>{dollars(f.beforeFeesUsd)}</Stat>
          <Stat label={f.feesUsd < 0 ? "Fee rebates" : "Fees"}>{dollars(Math.abs(f.feesUsd))}</Stat>
          <Stat label="Funding, included" value={f.fundingUsd}>{dollars(f.fundingUsd)}</Stat>
          <Stat label="Trades won">{f.wonPct.toFixed(0)} %</Stat>
          <Stat label="Without the best trade" value={f.withoutBestUsd}>{dollars(f.withoutBestUsd)}</Stat>
          <Stat label="Liquidated">{f.liquidated} of {f.trades}</Stat>
          <Stat label="Winners held, median">{f.heldWonMs === null ? "None" : held(f.heldWonMs)}</Stat>
          <Stat label="Losers held, median">{f.heldLostMs === null ? "None" : held(f.heldLostMs)}</Stat>
          <Stat label="Open now, not counted">{data.openNow ?? "Not known"}</Stat>
        </dl>
      </section>

      <section className={s.block} aria-label="Habits">
        <h4 className={s.label}>Habits that stand out from chance</h4>
        {!said && <p className={s.quiet}>The habits could not be checked right now. Paste the address again a little later.</p>}
        {said && said.stated.length > 0 && <ul className={s.habits}>{said.stated.map((x) => <li key={x.title}><b>{x.title}</b>{x.detail}</li>)}</ul>}
        {said && said.stated.length === 0 && <p className={s.none}>{checked ? "None of those checked." : "Too few trades to tell."}</p>}
        {said && said.chance.length > 0 && <p className={s.quiet}>Could be chance: {said.chance.join("; ")}.</p>}
        {said && checked && said.few.length > 0 && <p className={s.quiet}>Too few trades to tell: {said.few.join("; ")}.</p>}
      </section>

      <p className={s.foot}>
        {h && checked ? `Checked on ${h.priced === h.entries ? `all ${h.entries}` : `${h.priced} of ${h.entries}`} trades, those in coins with recorded prices, against the same trades at shuffled times. Up to about 1 report in 20 lists a habit that is only luck. ` : ""}
        {f.partial > 0 ? `${count(f.partial, "trade")} that Phoenix's history holds only in part ${f.partial === 1 ? "is" : "are"} left out of the times and habits. ` : ""}
        Public data from Phoenix. Past trades only.
      </p>
    </article>
  );
}
