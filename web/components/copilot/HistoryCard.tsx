import { Icon } from "@/components/ds/Icon";
import type { HistoryCardEvent } from "@/lib/types";

function tone(v: string): string {
  if (v.startsWith("+")) return "fl-num fl-num--profit";
  if (v.startsWith("-")) return "fl-num fl-num--loss";
  return "fl-num";
}

/** Labelled history as a table. Built by code from plane data; the model never writes these numbers. */
export function HistoryCard({ card }: { card: HistoryCardEvent }) {
  return (
    <div className="hc">
      <div className="hc__head">
        <span className="fl-eyebrow">{card.eyebrow}</span>
        <div className="hc__title">{card.title}</div>
        <div className="hc__sub">{card.subtitle}</div>
      </div>
      <div className="hc__scroll">
        <table className="hc__table">
          <thead>
            <tr>
              {card.columns.map((c, i) => (
                <th key={c} className={i === 0 ? undefined : "hc__num"}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {card.rows.map((r) => (
              <tr key={r.cells[0]} className={r.tone === "muted" ? "hc__row--muted" : undefined}>
                {r.cells.map((c, i) =>
                  i === 0 ? (
                    <td key={i}>{c}</td>
                  ) : (
                    <td key={i} className="hc__num">
                      <span className={tone(c)}>{c}</span>
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {card.stats.length > 0 && (
        <div className="hc__stats">
          {card.stats.map((s) => (
            <div key={s.label} className="hc__stat">
              <span className="hc__stat-label">{s.label}</span>
              <span className="fl-num hc__stat-value">{s.value}</span>
            </div>
          ))}
        </div>
      )}
      <ul className="hc__notes">
        {card.notes.map((n) => (
          <li key={n}>
            <Icon name="info" size={13} />
            <span>{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
