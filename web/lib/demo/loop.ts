// The demo tick loop: every TICK_MS, one shared market snapshot for every demo session, then the matching engine and
// each running demo agent. Started on the first demo request; unref'd so it never keeps the server alive.
import { MARKETS, tick, type Quotes, type Symbol } from "./exchange";
import type { MarketReader } from "./market";
import { deps } from "./deps";
import { allSessions, persist, type DemoState } from "./store";
import { stepAgents } from "./agents/run";

export const TICK_MS = 3000;

const g = globalThis as unknown as { __4lphaDemoLoop?: { timer: ReturnType<typeof setInterval> | null; busy: boolean; last: Quotes; lastAt: number } };
function loopState() {
  if (!g.__4lphaDemoLoop) g.__4lphaDemoLoop = { timer: null, busy: false, last: {}, lastAt: 0 };
  return g.__4lphaDemoLoop;
}

/** Symbols whose order book a tick needs: resting orders, open positions (triggers, liquidation) and running agents. */
export function bookSymbols(sessions: readonly DemoState[]): Symbol[] {
  const need = new Set<Symbol>();
  for (const s of sessions) {
    for (const o of s.account.orders) need.add(o.symbol);
    for (const a of s.agents) if (a.state !== "stopped") need.add(a.market);
  }
  return MARKETS.filter((m) => need.has(m));
}

export async function runTick(reader: MarketReader, nowMs = Date.now()): Promise<Quotes> {
  const sessions = allSessions().filter((s) => s.account.registered);
  const active = sessions.filter((s) => s.account.positions.length || s.account.orders.length || s.account.triggers.length || s.agents.some((a) => a.state !== "stopped"));
  if (!active.length) return {};
  const quotes = await reader.quotes(MARKETS, bookSymbols(active));
  for (const s of active) {
    try {
      tick(s.account, quotes, nowMs);
      await stepAgents(s, quotes, nowMs);
    } catch {
      // One session's failure never stops the others; its agent records its own hold reason.
    }
  }
  return quotes;
}

/** Latest snapshot the loop read (for reads between ticks), possibly empty. */
export function lastQuotes(): Quotes {
  return loopState().last;
}

// The interval calls the tick through globalThis, so a module reload (next dev) runs the current code, never a stale closure.
(globalThis as unknown as { __4lphaDemoTick?: () => Promise<Quotes> }).__4lphaDemoTick = () => runTick(deps().reader);

export function ensureLoop() {
  const st = loopState();
  if (st.timer) return;
  st.timer = setInterval(() => {
    if (st.busy) return;
    st.busy = true;
    const run = (globalThis as unknown as { __4lphaDemoTick?: () => Promise<Quotes> }).__4lphaDemoTick ?? (() => runTick(deps().reader));
    run()
      .then((q) => {
        if (Object.keys(q).length) {
          st.last = q;
          st.lastAt = Date.now();
        }
      })
      .catch(() => {
        // Market data unavailable: orders wait, agents hold on their own stale-data rule.
      })
      .finally(() => {
        st.busy = false;
        persist();
      });
  }, TICK_MS);
  (st.timer as { unref?: () => void }).unref?.();
}
