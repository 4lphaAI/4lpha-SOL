// The head of a column that sorts: high end first, low end next, then the list's own order (docs/specs/strategy-builder.md
// section 24). Used by the list of 4lphaSim and by Your strategies.
import type { SimSort } from "@4lpha/strategy-engine";
import { nextSort, type Sorting } from "@/lib/lab/strategies";
import s from "./Simulations.module.css";

export function SortHead({ by, label, sort, base = null, onSort }: { readonly by: SimSort; readonly label: string; readonly sort: Sorting; /** The column that the list's own order goes by, if any. */ readonly base?: Sorting; readonly onSort: (to: Sorting) => void }) {
  const now = sort ?? base, on = now?.by === by;
  return (
    <th aria-sort={on ? (now.up ? "ascending" : "descending") : undefined}>
      <button type="button" className={s.sort} data-on={on ? (now.up ? "up" : "down") : undefined} title={`Sort by ${label}`} onClick={() => onSort(nextSort(now, by))}>{label}
        <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M5 1 9 6H1z" /><path d="M5 13 1 8h8z" /></svg>
      </button>
    </th>
  );
}
