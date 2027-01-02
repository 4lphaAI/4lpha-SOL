"use client";
// On top of 4lphaSim: how the strategies that lead the list got there (docs/specs/strategy-builder.md section 26). Every
// figure comes from the lab, which wrote it down while the simulation ran; nothing here is worked out or smoothed.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChartRange, Performance, PublicEntry } from "@4lpha/strategy-engine";
import { colours, domainOf, drawnOf, heightAt, moment, pathOf, pointAt, scaleOf, snap, ticksOf } from "@/lib/lab/performance";
import { copiedText, runTime, titleOf, tradesText } from "./communityText";
import { count, dropText, percent, tone, winRate } from "./format";
import { StaleLine } from "./StaleLine";
import { Title } from "./Title";
import { usePublic, type Failure } from "./usePolled";
import p from "./PerformanceChart.module.css";

const DAY = 86_400_000, NEAR_PX = 12, LEFT = 50, RIGHT = 12, TOP = 10, BOTTOM = 26;
const RANGES: readonly (readonly [ChartRange, string, number])[] = [["1d", "24h", DAY], ["7d", "7d", 7 * DAY], ["30d", "30d", 30 * DAY], ["all", "All", 0]];
const colour = (n: number | undefined): string => `var(--s${(n ?? 0) % 10})`;
const Key = ({ n }: { readonly n: number | undefined }) => <i className={p.key} style={{ "--c": colour(n) } as React.CSSProperties} aria-hidden="true" />;
const Pct = ({ x, digits }: { readonly x: number; readonly digits?: number }) => <b className={p.pct} data-tone={tone(x)}>{percent(x, digits)}</b>;

type Plot = { readonly data: Performance; readonly slots: Readonly<Record<string, number>>; readonly focus: string | null; readonly onNear: (id: string | null) => void; readonly onPick: (id: string | null) => void; /** Before the browser has measured the box. */ readonly first?: { readonly width: number; readonly height: number } };
export function PerformancePlot({ data, slots, focus, onNear, onPick, first = { width: 0, height: 0 } }: Plot) {
  // Which line was pressed. A finger leaves the plot before its click arrives, so what is near by then does not count.
  const box = useRef<HTMLDivElement>(null), pressed = useRef<string | null>(null), [{ width, height }, setSize] = useState(first), [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight }), seen = new ResizeObserver(measure);
    measure(); seen.observe(el);
    // A finger that is lifted leaves the figures where they are, until it touches something else.
    const away = (e: PointerEvent) => { if (!el.contains(e.target as Node)) setAt(null); };
    document.addEventListener("pointerdown", away);
    return () => { seen.disconnect(); document.removeEventListener("pointerdown", away); };
  }, []);
  const lines = useMemo(() => drawnOf(data), [data]), [from, to] = domainOf(data);
  const scale = useMemo(() => scaleOf(lines.flatMap((l) => l.parts).flatMap((part) => part.map((x) => x[1]))), [lines]);
  const wide = Math.max(1, width - LEFT - RIGHT), high = Math.max(1, height - TOP - BOTTOM), x = (v: number) => LEFT + ((v - from) / (to - from)) * wide, y = (v: number) => TOP + ((scale.high - v) / (scale.high - scale.low)) * high;
  const names = new Map(data.lines.map((l) => [l.entry.id, l.entry]));

  // The app is drawn at 110 % (html{zoom:1.1}), and a pointer reports the pixels of the window.
  const look = (e: React.PointerEvent): string | null => {
    const r = e.currentTarget.getBoundingClientRect(), zoom = r.width / width || 1, px = (e.clientX - r.left) / zoom, py = (e.clientY - r.top) / zoom, t = Math.min(to, Math.max(from, from + ((px - LEFT) / wide) * (to - from)));
    let near: string | null = null, best = e.pointerType === "touch" ? NEAR_PX * 2 : NEAR_PX;
    for (const l of lines) { const v = heightAt(l.parts, t); if (v !== null && Math.abs(y(v) - py) < best) { best = Math.abs(y(v) - py); near = l.id; } }
    const own = lines.filter((l) => l.id === near);
    setAt(snap(own.length ? own : lines, t)); onNear(near);
    return near;
  };
  const shown = at !== null && at >= from && at <= to ? at : null, some = focus ? lines.filter((l) => l.id === focus) : lines;
  const dots = shown === null ? [] : some.flatMap((l) => { const q = pointAt(l.parts, shown); return q ? [{ id: l.id, at: q[0], pct: q[1] }] : []; }).sort((a, b) => b.pct - a.pct);
  const label = `Return of ${count(lines.length, "strategy", "strategies")} since each became public. ${data.lines.map((l) => `${titleOf(l.entry)} ${percent(l.entry.returnPct)}`).join(", ")}.`;
  return (
    <div ref={box} className={p.plot}>
      {width > 0 && <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} onPointerMove={look} onPointerDown={(e) => { pressed.current = look(e); }} onClick={() => onPick(pressed.current)} onPointerLeave={(e) => { if (e.pointerType !== "touch") setAt(null); onNear(null); }}>
        {scale.ticks.map((v) => <g key={v}><line className={`${p.grid} ${v === 0 ? p.zero : ""}`} x1={LEFT} x2={width - RIGHT} y1={y(v)} y2={y(v)} /><text x={LEFT - 8} y={y(v) + 4} textAnchor="end">{v}%</text></g>)}
        {ticksOf([from, to], Math.max(2, Math.floor(wide / 90))).map((t) => <text key={t.at} x={x(t.at)} y={height - 6} textAnchor={x(t.at) < LEFT + 20 ? "start" : x(t.at) > width - RIGHT - 20 ? "end" : "middle"}>{t.text}</text>)}
        {shown !== null && <line className={p.cross} x1={x(shown)} x2={x(shown)} y1={TOP} y2={height - BOTTOM} />}
        {/* The leader lies on top, and what is looked at above all. */}
        {[...lines].reverse().sort((a, b) => Number(a.id === focus) - Number(b.id === focus)).map((l) => <path key={l.id} className={p.line} style={{ stroke: colour(slots[l.id]) }} data-on={l.id === focus ? "" : undefined} data-dim={focus && l.id !== focus ? "" : undefined} d={pathOf(l.parts, x, y)} />)}
        {dots.map((d) => <circle key={d.id} className={p.dot} style={{ stroke: colour(slots[d.id]) }} cx={x(d.at)} cy={y(d.pct)} r={4} />)}
      </svg>}
      {shown !== null && dots.length > 0 && <div className={p.tip} style={width < 480 ? (x(shown) > width / 2 ? { left: 0 } : { right: 0 }) : x(shown) > width / 2 ? { right: width - x(shown) + 14 } : { left: x(shown) + 14 }}>
        <time>{moment(shown)}</time>
        {dots.map((d) => <p key={d.id}><Key n={slots[d.id]} /><span><Title entry={names.get(d.id)!} /></span><Pct x={d.pct} digits={2} /></p>)}
      </div>}
    </div>
  );
}

const aboutOf = (e: PublicEntry): string => [copiedText(e), tradesText(e)].filter(Boolean).join(". ");
const One = ({ entry: e, n, now }: { readonly entry: PublicEntry; readonly n: number | undefined; readonly now: number }) => (
  <div className={p.one}>
    <div className={p.who}><strong><Key n={n} /><span className={p.name}><Title entry={e} /></span></strong><small title={aboutOf(e)}>{aboutOf(e)}</small></div>
    <dl>
      <div><dt>PnL</dt><dd data-tone={tone(e.returnPct)}>{percent(e.returnPct)}</dd></div>
      <div><dt>Run time</dt><dd>{runTime(e.since, now)}</dd></div>
      <div><dt>Win rate</dt><dd>{winRate(e.winPct)}</dd></div>
      <div><dt>Max DD</dt><dd>{dropText(e.maxDrawdownPct)}</dd></div>
      <div><dt>Closed</dt><dd>{e.trades}</dd></div>
      <div><dt>Open now</dt><dd>{e.open}</dd></div>
    </dl>
    <a className="fl-btn fl-btn--secondary fl-btn--sm" href={`/community/${e.id}`}>View strategy</a>
  </div>
);

type View = { readonly data: Performance | null; readonly failure: Failure | null; readonly readAt?: number | null; readonly old?: boolean; readonly range: ChartRange; readonly onRange: (to: ChartRange) => void; readonly onAgain?: () => void; readonly first?: Plot["first"] };
export function PerformanceView({ data, failure, readAt = null, old = false, range, onRange, onAgain, first }: View) {
  const [near, setNear] = useState<string | null>(null), [picked, setPicked] = useState<string | null>(null), [last, setLast] = useState<string | null>(null), [slots, setSlots] = useState<Readonly<Record<string, number>>>({});
  const ids = data?.lines.map((l) => l.entry.id) ?? [], kept = data ? colours(slots, ids) : slots;
  if (kept !== slots) setSlots(kept);
  const here = (id: string | null) => (id !== null && ids.includes(id) ? id : null), focus = here(near) ?? here(picked), about = data?.lines.find((l) => l.entry.id === (focus ?? here(last)))?.entry ?? data?.lines[0]?.entry;
  // The figures below stay with the line that was looked at last, so that the way to its button does not change them.
  const look = (id: string | null) => { setNear(id); if (id) setLast(id); }, pick = (id: string | null) => setPicked((was) => (was === id ? null : id));
  const long = data ? data.at - data.begins : 0, ranges = RANGES.filter(([id, , span]) => id === "all" || id === range || long > span);
  return (
    <section className={p.card} aria-label="Performance of the leading strategies">
      <div className={p.head}>
        <div>
          <h2>{data && data.lines.length > 1 ? `Top ${data.lines.length} strategies by PnL` : "Strategies by PnL"}</h2>
          {data && <p className={p.sum}><b>{data.total}</b> {data.total === 1 ? "simulation" : "simulations"} running, <b>{data.traded}</b> traded so far{data.medianPct !== null && <>: median PnL <Pct x={data.medianPct} />, <b>{data.positive}</b> in profit</>}</p>}
        </div>
        {data && data.lines.length > 0 && ranges.length > 1 && <div className={p.seg} role="group" aria-label="Range">{ranges.map(([id, text]) => <button key={id} type="button" aria-pressed={range === id} onClick={() => onRange(id)}>{text}</button>)}</div>}
      </div>
      {!data ? (failure ? <div className={p.empty}><p role="alert">The chart did not load. The list below is not affected.</p>{onAgain && <button type="button" className="fl-btn fl-btn--secondary fl-btn--sm" onClick={onAgain}>Try again</button>}</div> : <div className={p.wait} role="status" aria-label="Loading the chart" />)
        : !data.lines.length ? <div className={p.empty}><p role="status">{data.total ? "No simulation has opened a position yet. Its line begins here with its first one." : "No public simulation is running yet."}</p></div>
        : <>
          <div className={p.body} data-old={old ? "" : undefined}>
            <PerformancePlot data={data} slots={kept} focus={focus} onNear={look} onPick={pick} {...(first ? { first } : {})} />
            <div className={p.rows}>
              <p><span>Strategy</span><span>PnL</span></p>
              <ol>{data.lines.map(({ entry: e }, i) => <li key={e.id}><button type="button" title={[titleOf(e), copiedText(e)].filter(Boolean).join(". ")} aria-pressed={picked === e.id} data-on={focus === e.id ? "" : undefined} onPointerEnter={(x) => { if (x.pointerType !== "touch") look(e.id); }} onPointerLeave={() => setNear(null)} onFocus={() => setLast(e.id)} onClick={() => { setLast(e.id); pick(e.id); }}><span className={p.place}>{i + 1}</span><Key n={kept[e.id]} /><span className={p.name}><Title entry={e} /></span><Pct x={e.returnPct} /></button></li>)}</ol>
            </div>
          </div>
          {about && <One entry={about} n={kept[about.id]} now={data.at} />}
        </>}
      <StaleLine failed={data !== null && failure !== null} readAt={readAt} />
    </section>
  );
}

/** Reads as often as the list below it, which has the same figures. */
export function PerformanceChart() {
  const [range, setRange] = useState<ChartRange>("all");
  const { data: read, failure, readAt, reload } = usePublic<Performance>(`/api/lab/community/chart?range=${range}`, 30_000), [shown, setShown] = useState<Performance | null>(null);
  // While another range is read, the one of before stays.
  if (read && read !== shown) setShown(read);
  const data = read ?? (failure ? null : shown);
  return <PerformanceView data={data} failure={failure} readAt={readAt} old={!read && data !== null} range={range} onRange={setRange} onAgain={reload} />;
}
