// A running agent's read-only page (the Running tab's public runs), called by scripts/compile-design.mjs after the
// other patches. It shows what the web's public run page shows (web/components/PublicRunView.tsx): the state's colour,
// equity and PnL from the plane's valuation, the estimated liquidation, the run's positions with an Arbitrage's spot
// leg, its open orders, a Funding tab, activity rows with fills as the web lists them, and a chart of the agent's
// levels and fills. The data comes from src/live/market.ts (liveRunAgent) and src/live/runView.ts; the chart from
// src/live/runChart.tsx. Each anchor must occur exactly once, so a changed design fails the compile.

export const RUNS_ADAPTATIONS = [
  [
    "A running agent's page shows the state's colour (green running, amber held, grey otherwise), equity and PnL from the plane's valuation (-- when it has none), and the estimated liquidation of the run's position from the owner's public Phoenix account",
    'operator 2026-12-13: the dot was grey and equity, PnL and est. liq. were always --',
  ],
  [
    "A chart icon beside the agent key opens a chart on a running agent's page (folded at first, operator 2026-12-13): the market's Phoenix mark candles (1h), the agent's levels (a Futures DCA round's average, adds, TP and SL; a grid's bounds and resting orders; the position's entry and liquidation; an Arbitrage spot leg's entry), its fills as marks, and for an Arbitrage leg the CoinGecko spot price dashed",
    'operator 2026-12-13: the web draws each agent on its chart',
  ],
  [
    "A running agent's page lists its positions in the owner's main account (the market's perp, and an Arbitrage or Smart Switch Arbitrage leg's spot with the entry its swap paid)",
    'operator 2026-12-13: the spot leg was not shown',
  ],
  [
    "The agent page's tabs are Activity, Rounds (Futures DCA only), Funding and Open orders; Funding sums and lists the run market's hourly payments since the run started (the web's Funding tab); Open orders lists the owner's resting orders in the market with what each is for",
    'operator 2026-12-13: funding and open orders were missing; Activity, Funding and Open orders show 10 rows a page with Prev and Next',
  ],
  [
    "A running agent's Activity lists the plane's events and the account's fills during the run as the web does: event, time, side, size at price, maker or taker, fee and realized PnL",
    'operator 2026-12-13: activity should read like the web',
  ],
]

export function runsLogic(input) {
  let code = input
  const swap = (from, to) => {
    const n = code.split(from).length - 1
    if (n !== 1) throw new Error(`runs patch anchor found ${n} times: ${from.slice(0, 70)}`)
    code = code.replace(from, () => to)
  }
  // the agent page's tabs: Activity, Rounds (Futures DCA only), Funding, Open orders
  swap(
    "b: { key: 'btab', dir: 'bdir', vals: ['activity', 'second', 'orders'] }",
    "b: { key: 'btab', dir: 'bdir', vals: ['activity', 'second', 'funding', 'orders'] }",
  )
  // an account agent's activity keeps its own row; a public run's rows are the web's (rich)
  swap(
    'activity: a.activity.map((r) => ({ text: r[0], when: r[1], hsh: r[2] })),',
    'activity: a.activity.map((r) => ({ text: r[0], when: r[1], hsh: r[2], plain: true, rich: false })),',
  )
  // Copy reads the public run itself (`run`); the tabs' geometry; defaults for an account agent's page
  swap(
    "    if (sel.pub) v.ag.copy = sel.src ? this.guard(() => this.copyRun(sel.src), 'hire') : null;",
    "    if (sel.pub) v.ag.copy = sel.run ? this.guard(() => this.copyRun(sel.run), 'hire') : null;\n" +
      // the run's PnL card (the web's agent share card), as account agents get it in demo.mjs acctAgentView; it went
      // missing when liveRunAgent stopped passing the run as `src` (operator 2026-12-14)
      "    if (sel.pub && sel.run) { const pc = MK[sel.run.market] ? agentCard(sel.run, false, this.mkt(s, sel.run.market).mark) : null; v.ag.canShare = !!pc; v.ag.shareLabel = 'Share PnL card'; v.ag.share = () => { if (pc) openPnlShare(pc); }; }\n" +
      '    { const dcaT = !!v.ag.isDca; v.ag.tabN = dcaT ? 4 : 3; v.ag.tabW = (100 / v.ag.tabN).toFixed(4);\n' +
      "      const vis = dcaT ? ['activity', 'second', 'funding', 'orders'] : ['activity', 'funding', 'orders']; const bi = Math.max(0, vis.indexOf(s.btab || 'activity')); v.g.b.x = bi * 100;\n" +
      "      if (!dcaT && s.btab === 'second') { v.g.b.is.second = false; v.g.b.is.activity = true; v.g.b.c0 = 'on'; v.g.b.c1 = ''; }\n" +
      "      if (!v.ag.ordersEmpty) { v.ag.ordersTitle = 'No open orders'; v.ag.ordersEmpty = 'Resting orders are not shown in the app yet.'; }\n" +
      "      if (!v.ag.fund) v.ag.fund = { has: false, msg: 'Funding payments for this agent are not shown in the app yet.', rows: [] }; }\n" +
      // the chart opens from a chart icon and starts folded (operator 2026-12-13); the choice stays for the session
      "    v.ag.chartOn = !!s.runChartOn; v.ag.chartShow = !!v.ag.chart && !!s.runChartOn; v.ag.chartBtn = s.runChartOn ? 'Hide chart' : 'Show chart'; v.ag.chartIco = s.runChartOn ? 'acc' : 'mut'; h.runChartToggle = () => this.setState({ runChartOn: !this.cur().runChartOn });\n" +
      // Activity, Funding and Open orders show 10 rows a page (operator 2026-12-13), per agent page
      '    { const pg0 = s.runPg && s.runPg.id === v.ag.id ? s.runPg : { id: v.ag.id, act: 0, fund: 0, ord: 0 };\n' +
      '      const page = (key, rows) => { const all = rows || []; const n = Math.max(1, Math.ceil(all.length / 10)); const i = Math.min(Math.max(0, pg0[key] || 0), n - 1);\n' +
      '        const go = (d) => () => { const c = this.cur(); const cur = c.runPg && c.runPg.id === v.ag.id ? c.runPg : { id: v.ag.id, act: 0, fund: 0, ord: 0 }; const o = Object.assign({}, cur); o[key] = Math.min(Math.max(0, i + d), n - 1); this.setState({ runPg: o }); };\n' +
      "        return { rows: all.slice(i * 10, i * 10 + 10), pg: { on: all.length > 10, first: i === 0, last: i >= n - 1, text: (i + 1) + ' / ' + n, prev: go(-1), next: go(1) } }; };\n" +
      "      const pa = page('act', v.ag.activity); v.ag.activity = pa.rows; v.ag.pgAct = pa.pg;\n" +
      "      const po = page('ord', v.ag.orders); v.ag.orders = po.rows; v.ag.pgOrd = po.pg;\n" +
      "      if (v.ag.fund && v.ag.fund.rows) { const pf = page('fund', v.ag.fund.rows); v.ag.fund = Object.assign({}, v.ag.fund, { rows: pf.rows }); v.ag.pgFund = pf.pg; } else v.ag.pgFund = { on: false }; }\n" +
      // the agent wallet address (operator 2026-12-13): shown short, its copy button copies the whole address
      "    { const fullKey = (sel.run && sel.run.agentKey) || (sel.src && sel.src.agentKey) || ''; v.ag.canCopyKey = !!fullKey;\n" +
      "      h.copyAgentKey = () => { if (fullKey && copyText(fullKey)) this.toast('Agent wallet address copied'); else this.toast('Copy is not available on this phone.', true); }; }",
  )
  return "import { copyText } from '../../live/clipboard'\n" + code
}

export function runsTemplate(input) {
  let html = input
  const sub = (from, to) => {
    const n = html.split(from).length - 1
    if (n !== 1) throw new Error(`runs template anchor found ${n} times: ${from.slice(0, 70)}`)
    html = html.replace(from, () => to)
  }
  // the chart, above the equity card (compile-design.mjs turns this svg into src/live/runChart.tsx)
  const equity =
    '<div class="card pad fx col g8"><div class="fx jb as"><div class="fx col g4"><span class="eb">Equity</span>'
  sub(
    equity,
    '<sc-if value="{{ v.ag.chartShow }}" hint-placeholder-val="{{ false }}"><div class="card" style="padding:8px 6px 10px;overflow:hidden"><svg aria-label="Agent run chart" viewBox="0 0 380 236"></svg></div></sc-if>' +
      equity,
  )
  // the tags row's right side: the chart's icon button, then the agent wallet address alone (no label, so the row does
  // not wrap) whose copy button copies the whole address (operator 2026-12-13)
  const key =
    '<span class="fx ai g4 num t12 mut"><span>Key {{ v.ag.key }}</span><i class="ic i-copy " style="width:14px;height:14px;" aria-hidden="true"></i></span>'
  sub(
    key,
    '<div class="fx ai" style="gap:2px;flex:none"><sc-if value="{{ v.ag.chart }}" hint-placeholder-val="{{ false }}"><button class="ib" aria-label="{{ v.ag.chartBtn }}" aria-pressed="{{ v.ag.chartOn }}" onClick="{{ h.runChartToggle }}" style="width:34px;height:34px"><i class="ic i-candle {{ v.ag.chartIco }}" style="width:18px;height:18px;" aria-hidden="true"></i></button></sc-if>' +
      '<button class="fx ai press" style="gap:4px;background:none;border:0;padding:8px 0 8px 2px" aria-label="Copy the agent wallet address" onClick="{{ h.copyAgentKey }}"><span class="num t12 mut">{{ v.ag.key }}</span><i class="ic i-copy mut" style="width:14px;height:14px;" aria-hidden="true"></i></button></div>',
  )
  // the run's positions (the perp of its market, an Arbitrage's spot leg), above the latest-activity line
  const line = '<div class="sunk fx ai g10" style="padding:12px 14px;gap:10px"><i class="ic i-activity mut"'
  sub(
    line,
    '<sc-if value="{{ v.ag.hasPos }}" hint-placeholder-val="{{ false }}"><div class="card" style="overflow:hidden"><div class="fx jb ai" style="padding:12px 14px 4px"><span class="eb">Positions</span></div>' +
      '<sc-for list="{{ v.ag.pos }}" as="q" hint-placeholder-count="1"><div class="fx col" style="gap:6px;padding:8px 14px 12px;border-top:1px solid rgba(255,255,255,.07)">' +
      '<div class="fx ai jb"><div class="fx ai g8"><span class="t15 w6">{{ q.name }}</span><span class="badge {{ q.tagCls }}">{{ q.tagTxt }}</span></div><span class="num t15 w6 {{ q.pnlCls }}">{{ q.pnl }}</span></div>' +
      '<div class="kv"><span>Size</span><span class="num w5">{{ q.size }}</span></div><div class="kv"><span>Entry</span><span class="num w5">{{ q.entry }}</span></div>' +
      '<div class="kv"><span>Mark</span><span class="num w5">{{ q.mark }}</span></div><sc-if value="{{ q.hasLiq }}" hint-placeholder-val="{{ true }}"><div class="kv"><span>Est. liq.</span><span class="num w5">{{ q.liq }}</span></div></sc-if></div></sc-for></div></sc-if>' +
      line,
  )
  // tabs: Activity, Rounds (Futures DCA only), Funding, Open orders
  sub(
    'style="grid-template-columns:repeat(3,minmax(0,1fr))"><button role="tab" class="tb {{ v.g.b.c0 }}" onClick="{{ h.b_0 }}">Activity</button><button role="tab" class="tb {{ v.g.b.c1 }}" onClick="{{ h.b_1 }}">{{ v.ag.tab2 }}</button><button role="tab" class="tb {{ v.g.b.c2 }}" onClick="{{ h.b_2 }}">Open orders</button><div class="ul" style="width:33.3333%;',
    'style="grid-template-columns:repeat({{ v.ag.tabN }},minmax(0,1fr))"><button role="tab" class="tb {{ v.g.b.c0 }}" onClick="{{ h.b_0 }}">Activity</button><sc-if value="{{ v.ag.isDca }}" hint-placeholder-val="{{ false }}"><button role="tab" class="tb {{ v.g.b.c1 }}" onClick="{{ h.b_1 }}">Rounds</button></sc-if><button role="tab" class="tb {{ v.g.b.c2 }}" onClick="{{ h.b_2 }}">Funding</button><button role="tab" class="tb {{ v.g.b.c3 }}" onClick="{{ h.b_3 }}">Open orders</button><div class="ul" style="width:{{ v.ag.tabW }}%;',
  )
  // activity: a public run's rows read like the web's (event, time, side, size at price, maker or taker, fee, realized)
  const row =
    '<div class="row" style="padding:12px 14px"><div class="f1"><div class="t14 w5">{{ e.text }}</div><div class="t12 mut" style="margin-top:2px">{{ e.when }}</div></div><span class="fx ai g4 num t12 mut">{{ e.hsh }}</span></div>'
  sub(
    row,
    '<sc-if value="{{ e.plain }}" hint-placeholder-val="{{ true }}">' +
      row +
      '</sc-if>' +
      '<sc-if value="{{ e.rich }}" hint-placeholder-val="{{ false }}"><div class="row" style="padding:10px 14px;align-items:flex-start"><div class="f1 fx col" style="gap:4px">' +
      '<div class="fx ai jb"><span class="t14 w5">{{ e.label }}</span><span class="t12 mut num">{{ e.when }}</span></div>' +
      '<sc-if value="{{ e.fill }}" hint-placeholder-val="{{ false }}"><div class="fx ai" style="gap:6px"><span class="badge {{ e.sideCls }}">{{ e.sideTxt }}</span><span class="num t13">{{ e.what }}</span></div>' +
      '<div class="t12 mut num"><span>{{ e.meta }}</span><span class="{{ e.realCls }}">{{ e.real }}</span></div></sc-if>' +
      '<sc-if value="{{ e.event }}" hint-placeholder-val="{{ false }}"><div class="t13 mut">{{ e.text }}</div></sc-if></div></div></sc-if>',
  )
  // the Funding tab, before Open orders
  sub(
    '<sc-if value="{{ v.g.b.is.orders }}"',
    '<sc-if value="{{ v.g.b.is.funding }}" hint-placeholder-val="{{ false }}"><div class="{{ v.g.b.dir }}" style="padding:12px 16px 16px">' +
      '<sc-if value="{{ v.ag.fund.has }}" hint-placeholder-val="{{ false }}"><div class="card fx col g8" style="padding:12px 14px">' +
      '<div class="kv"><span>Funding PnL</span><span class="num w6 {{ v.ag.fund.totalCls }}">{{ v.ag.fund.total }}</span></div>' +
      '<div class="kv"><span>Received</span><span class="num w5">{{ v.ag.fund.received }}</span></div><div class="kv"><span>Paid</span><span class="num w5">{{ v.ag.fund.paid }}</span></div>' +
      '<div class="kv"><span>Payments</span><span class="num w5">{{ v.ag.fund.count }}</span></div><div class="t12 mut">{{ v.ag.fund.note }}</div></div>' +
      '<div class="card" style="overflow:hidden;margin-top:12px"><sc-for list="{{ v.ag.fund.rows }}" as="f" hint-placeholder-count="3"><div class="row" style="padding:10px 14px"><div class="f1"><div class="t13 num">{{ f.when }}</div><div class="t12 mut num">{{ f.info }}</div></div><span class="num t14 w6 {{ f.payCls }}">{{ f.pay }}</span></div></sc-for></div></sc-if>' +
      '<sc-if value="{{ v.ag.fund.msg }}" hint-placeholder-val="{{ false }}"><div class="t13 mut tc" style="padding:24px 12px">{{ v.ag.fund.msg }}</div></sc-if></div></sc-if>' +
      '<sc-if value="{{ v.g.b.is.orders }}"',
  )
  // Activity, Funding and Open orders: 10 rows a page, with Prev and Next under the list (operator 2026-12-13)
  const pager = (k) =>
    '<sc-if value="{{ v.ag.' +
    k +
    '.on }}" hint-placeholder-val="{{ false }}"><div class="fx ai jb" style="padding:10px 2px 0">' +
    '<button class="btn btn-s press" style="height:34px;padding:0 18px;font-size:13px;width:auto;flex:none" disabled="{{ v.ag.' +
    k +
    '.first }}" onClick="{{ v.ag.' +
    k +
    '.prev }}">Prev</button>' +
    '<span class="t12 mut num">{{ v.ag.' +
    k +
    '.text }}</span>' +
    '<button class="btn btn-s press" style="height:34px;padding:0 18px;font-size:13px;width:auto;flex:none" disabled="{{ v.ag.' +
    k +
    '.last }}" onClick="{{ v.ag.' +
    k +
    '.next }}">Next</button></div></sc-if>'
  const after = (start, end, insert) => {
    if (html.split(start).length !== 2) throw new Error('runs template pager anchor not found once: ' + start)
    const i = html.indexOf(start)
    const j = html.indexOf(end, i)
    if (j < 0) throw new Error('runs template pager end not found: ' + end)
    html = html.slice(0, j + end.length) + insert + html.slice(j + end.length)
  }
  after('<sc-for list="{{ v.ag.activity }}"', '</sc-for></div>', pager('pgAct'))
  after('<sc-for list="{{ v.ag.fund.rows }}"', '</sc-for></div>', pager('pgFund'))
  after('<sc-for list="{{ v.ag.orders }}"', '</sc-for></div>', pager('pgOrd'))
  // Open orders: what the empty state says follows what was read
  sub(
    '<div class="t16 w6">No open orders</div><div class="t13 mut" style="max-width:280px">Resting orders are not shown in the app yet.</div>',
    '<div class="t16 w6">{{ v.ag.ordersTitle }}</div><div class="t13 mut" style="max-width:280px">{{ v.ag.ordersEmpty }}</div>',
  )
  return html
}
