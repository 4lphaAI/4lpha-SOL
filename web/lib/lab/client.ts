// The lab (scripts/lab-server.ts), called only from the web server. The browser never sees its address or token.
import type { Activity, ChartRange, CommunityPage, Habits, HabitTrade, Performance, PublicEntryView, PublicLine, PublicPerson, PublicProfile, SavedStrategies, SimSort, SimSummary, SimView, Spec } from "@4lpha/strategy-engine";

export class LabError extends Error {
  constructor(readonly code: string, message: string) { super(message); this.name = "LabError"; }
}
/** Off unless the operator turns it on and names the service. */
export const labEnabled = (): boolean => process.env.LAB_ENABLED === "1" && Boolean(process.env.LAB_URL);

const SAY: Record<string, string> = {
  busy: "Sigma Lab is busy right now. Try again in a moment.", too_slow: "This card takes too long to read. Use fewer markets or longer candles.",
  no_data: "There is no price history for this market yet.", validation_failed: "This card cannot run as it is.",
  // About saved strategies and simulations.
  off: "This is turned off right now.", not_found: "This strategy or simulation is not there any more.",
  too_many_runs: "Ten simulations are running already. Delete one to start another.", full: "All places for simulations are taken right now. Try again later.",
  changed: "This strategy was edited somewhere else meanwhile. Open its latest rules, then make your change.",
  ended: "This simulation has ended, so its rules do not change any more. Start a new strategy from them.",
  nickname_taken: "This name is taken. Try another one.",
  too_many_strategies: "You have 50 saved strategies. Delete one to save another.", too_many_versions: "This strategy has 100 versions. Start a new chat to begin a new one.",
};
/** `owner`: the signed-in wallet as the plane reports it, never an address that a browser sent. */
async function call<T>(path: string, body: unknown, { method = "POST", owner, sim = owner !== undefined, patience = 45_000 }: { method?: "GET" | "POST" | "DELETE"; owner?: string; /** About a simulation: for what is said when it fails. */ sim?: boolean; patience?: number } = {}): Promise<{ data: T; cached: boolean }> {
  if (!labEnabled()) throw new LabError("off", "Sigma Lab is turned off right now.");
  const token = process.env.LAB_TOKEN;
  let res: Response, out: unknown;
  try {
    res = await fetch(new URL(path, process.env.LAB_URL), {
      method, headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...(owner ? { "x-lab-owner": owner } : {}) }, ...(method === "POST" ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(patience), cache: "no-store",
    });
    out = await res.json();
  } catch (e) {
    // Out of patience is not the same as never started: the service may still be working on it.
    if (e instanceof Error && e.name === "TimeoutError") throw new LabError("timeout", sim ? "4lphaSim took too long to answer. Try again in a moment." : "Sigma Lab took too long to answer. Try again in a moment.");
    throw new LabError("unavailable", sim ? "4lphaSim did not answer. Try again in a moment." : "Sigma Lab did not answer. Try again in a moment.");
  }
  const { data, error, meta } = (out ?? {}) as { data?: T; error?: { code?: string }; meta?: { cached?: boolean } };
  if (!res.ok || data === undefined || data === null) { const code = error?.code ?? "unavailable"; throw new LabError(code, SAY[code] ?? "That did not work. Try again in a moment."); }
  return { data, cached: meta?.cached === true };
}
export const fetchActivity = (spec: Spec) => call<Activity>("/v1/lab/activity", { spec });
/** The trades of a wallet, without the wallet. */
export const fetchHabits = (trades: readonly HabitTrade[], until: number) => call<Habits>("/v1/lab/habits", { trades, until });

// ---- Saved strategies and simulations, for one owner ----

const mine = <T>(owner: string, method: "GET" | "POST" | "DELETE", path: string, body: unknown = {}) => call<T>(`/v1/lab/${path}`, body, { method, owner, patience: 15_000 }).then((r) => r.data);
export type StoredVersion = { version: number; name: string; spec: Spec; card: unknown };
export const listSaved = (owner: string) => mine<SavedStrategies>(owner, "GET", "strategies");
export const readSaved = (owner: string, id: string) => mine<{ id: string; name: string; versions: StoredVersion[] }>(owner, "GET", `strategies/${encodeURIComponent(id)}`);
export const saveVersion = (owner: string, body: { ref: string; strategy: string | null; version: number; spec: Spec; card: unknown; /** Null leaves it as it is; a new strategy is public. */ private: boolean | null; /** The newest version this card knows of: with a newer one there the save is refused. */ after?: number; from?: { id: string; name: string; version: number; spec: Spec } }) => mine<{ strategy: string; version: number }>(owner, "POST", "strategies", body);
export const setPrivate = (owner: string, id: string, on: boolean) => mine<{ private: boolean }>(owner, "POST", `strategies/${encodeURIComponent(id)}/private`, { private: on });
export const removeSaved = (owner: string, id: string) => mine<{ removed: true }>(owner, "DELETE", `strategies/${encodeURIComponent(id)}`);
export const startSim = (owner: string, strategy: string) => mine<SimSummary>(owner, "POST", "runs", { strategy });
export const readSim = (owner: string, id: string) => mine<SimView>(owner, "GET", `runs/${encodeURIComponent(id)}`);

// ---- The Community list (section 9): reading needs nobody, the rest an owner ----

const seen = <T>(path: string) => call<T>(`/v1/lab/${path}`, null, { method: "GET", sim: true, patience: 10_000 }).then((r) => r.data);
export type EntryAnswer = { live: PublicEntryView | null; ended: PublicLine | null; by: PublicPerson };
export const readCommunity = (page: number, market: string | null, sort: { by: SimSort; up: boolean } | null = null) => seen<CommunityPage>(`community?page=${page}${market ? `&market=${encodeURIComponent(market)}` : ""}${sort ? `&sort=${sort.by}&dir=${sort.up ? "up" : "down"}` : ""}`);
/** The chart on top of that list. */
export const readPerformance = (range: ChartRange) => seen<Performance>(`community/chart?range=${range}`);
export const readEntry = (id: string) => seen<EntryAnswer>(`community/${encodeURIComponent(id)}`);
export const readCreator = (id: string) => seen<PublicProfile>(`creators/${encodeURIComponent(id)}`);
export const copyEntry = (owner: string, id: string) => mine<{ strategy: string; version: number }>(owner, "POST", `community/${encodeURIComponent(id)}/copy`);
/** Gives a random name to a wallet that has none yet. */
export const readProfile = (owner: string) => mine<PublicPerson>(owner, "GET", "profile");
export const nameProfile = (owner: string, nickname: string) => mine<PublicPerson>(owner, "POST", "profile", { nickname });
export const eraseProfile = (owner: string) => mine<{ removed: true }>(owner, "DELETE", "profile");

type Features = { simulating: boolean; publishing: boolean };
const NONE: Features = { simulating: false, publishing: false };
let asked: { at: number; on: Promise<Features> } | null = null;
/** What the service offers: simulations, and the Community list. Asked once a minute at most, also when it does not answer: every chat waits for this. */
export function features(now = Date.now()): Promise<Features> {
  if (!labEnabled()) return Promise.resolve(NONE);
  if (!asked || now - asked.at > 60_000) asked = { at: now, on: call<Partial<Features>>("/v1/lab/status", null, { method: "GET", patience: 1_500 }).then((r) => ({ simulating: r.data.simulating === true, publishing: r.data.publishing === true }), () => NONE) };
  return asked.on;
}
export const simulating = async (): Promise<boolean> => (await features()).simulating;
export const resetSimulatingForTest = () => { asked = null; };
