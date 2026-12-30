// A simulation in words, all of them from code: its state and what it waits for. Times are those of the reader.
import type { SimSummary } from "@4lpha/strategy-engine";

const CLOCK = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }), DATED = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
/** Today by its time, any other day with its date. */
export const when = (ms: number, now = Date.now()): string => (new Date(ms).toDateString() === new Date(now).toDateString() ? CLOCK : DATED).format(ms);

export function statusOf(r: Pick<SimSummary, "status" | "endedBy" | "note">): string {
  if (r.status === "ended") return r.endedBy === "drawdown_stop" ? "Ended by the drawdown stop" : r.endedBy === "out_of_funds" ? "Out of funds" : r.endedBy === "unvisited" ? "Ended, not visited for 60 days" : "Ended";
  return r.note?.kind === "held" ? "On hold" : r.note?.kind === "catching_up" ? "Catching up" : r.note?.kind === "waiting_prices" ? "Waiting for prices" : "Running";
}
export function noteOf(r: Pick<SimSummary, "status" | "note">, now = Date.now()): string | null {
  if (r.status === "ended" || !r.note) return null;
  const since = when(r.note.since, now);
  return r.note.kind === "held" ? `On hold: no prices from Phoenix since ${since}. It goes on by itself when they are back.`
    : r.note.kind === "catching_up" ? `Working out what happened since ${since} from recorded prices.` : `Waiting for prices since ${since}. Nothing is filled at a price nobody has seen.`;
}
