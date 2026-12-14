// Demo Mode and account patches for the compiled prototype, called by scripts/compile-design.mjs.
// Owned by the Demo Mode and account work (see .agents/HANDOFF.md); compile-design.mjs only calls these hooks.
//
// demoLogic(code) gets Main's logic source after the market and Sigma patches and returns it
// patched, with a local swap that throws unless its anchor occurs exactly once, so a changed design
// fails the compile instead of shipping fixtures. Runtime: src/live/demo.ts (the demo session) and
// src/live/account.ts (the owner's account, for the demo owner and for a signed-in wallet).
//
// demoTemplate(html) gets Main.dc.html before it is parsed.
//
// DEMO_ADAPTATIONS rows are appended to src/proto/generated/ADAPTATIONS.md: [change, why].

export const DEMO_ADAPTATIONS = [
  ['Open positions show Close position alone (no TP/SL button); refused TP/SL toasts show the warning icon; Deposit and Withdraw in Demo Mode say the demo has none, with the info icon; leaving Demo Mode turns the ticket\'s TP/SL off', 'Fable audit 2026-12-12: TP/SL on an open position and Demo deposits ended in a dead end with a success tick'],
  ['After a start, "Open agent" opens the new agent (the public run viewed before is cleared); an agent that gave its account back shows no Pause, Stop or Revoke, and closing its stop result in any way returns to the list', 'Fable re-audit 2026-12-11: a reviewer who viewed a public run then hired saw that run, read only, with no Stop; an ended agent kept its controls'],
  ['The hire page shows the plane\'s answer for the draft (Arbitrage entry rule and 7-day funding; Smart Switch regime, ADX, mode and reason) and Phoenix funding averages over 3, 7 and 30 days, or -- until read; an Arbitrage whose entry rule does not hold cannot be hired and says why', 'Fable audit 2026-12-11: the design showed a fixed ADX and multiples of the current funding rate as history, and Hire Now let a start through that the plane then refused'],
  ['A position opened on this phone shows the leverage of its ticket (blended when added to), its margin (notional at entry / that leverage), ROI (PnL / margin) and the account margin ratio (maintenance margin, half the initial margin at the market maximum leverage, over equity); a position opened elsewhere shows the account leverage as the web does', 'operator 2026-12-11: a 20x order showed as 4.9x (Phoenix is cross margin and keeps no per-position leverage) and Margin, ROI and Margin ratio were always --'],
  ['A demo Stop whose withdrawal the demo plane refuses because the agent account still holds something (main_account_not_empty) revokes instead, which moves that account to the main demo account; the success sheet and toast say so', 'dApp Store review 2026-12-11: an Arbitrage demo agent could be left with a spot remainder and no way to finish Stop in the app'],
  ['Try demo and the Account demo switch start (or rejoin) a demo session on the web app, POST /api/demo/session; switching it off ends it (DELETE); an open demo session comes back at start', 'Demo Mode is the web\'s own: virtual USDC on live prices'],
  ['The account is read from the web (GET /api/account and /api/wallet/usdc, snapshot every 5 s) for the demo owner in Demo Mode and for a signed-in wallet otherwise: free margin, Total value, All time, Allocation, the empty state and the position rows come from it; Today and the Markets PnL card show --', 'The fixture account showed results that are not the owner\'s'],
  ['Positions render as one list (Trade, Assets overview, Assets positions) instead of three fixed slots', 'An account can hold any number of positions'],
  ["In demo, an order that rests as a limit order says so on the wallet sheet (the order card's own sentence, without 'The rest') and opens the Orders tab", 'Nothing opened yet'],
  ["Orders render as one list of the account's resting orders (market, Buy or Sell, Limit or Limit · Reduce only, filled of total, price) in place of the static order card; Cancel the rest shows only in demo, where it runs the web's cancel flow on the demo session (the order id comes from the plane's owner account read) and toasts the design's line", "An account can hold any number of orders; a real wallet's cancel is not wired here"],
  ['In demo, the wallet sheet hides the sample transaction row and the close sentence names what was closed; on an account position the close sheet shows -- for fees and the amount back', 'No demo operation has a transaction on Solana, and the account gives no per-position margin'],
  ['In demo, the fixture positions, open order, agents and recent activity are hidden', 'They are not the demo session\'s'],
  ['With OWNER_PHASE_A on, the order and close reviews show "Solflare safety check | up to +0.000002 SOL" when the plane\'s quote allows wallet checks', "The web's OrderReview shows the same row; only then may a wallet's added checks pass the plane's second check (spec revision 3.2)"],
  ["With OWNER_PHASE_A on, a signed-in wallet without a Phoenix account sees \"Set up your Phoenix account, then deposit USDC to trade. 4lpha pays the setup fee.\" and a Set up Phoenix account button (it opens the funding sheet on the setup step) in place of the ticket preview", 'The account must be set up before a deposit, and the web pays the setup fee'],
  ["Owner signing Phase A (switched off in this build, docs/specs/mobile-owner-signing.md): with OWNER_PHASE_A on, a signed-in wallet's order, close, deposit and withdrawal go to the owner flows (src/live/owner.ts, src/live/funding.tsx); the confirm and close sheets then show the plane's quote ('--' until it arrives)", 'Real orders are reviewed with the plane numbers and signed in the wallet, as on the web'],
  ["A signed-in wallet's Close position on an account position says signing is not enabled in this build instead of the prototype's simulated wallet step; TP/SL on an open account position (demo or wallet) says it is not available yet", 'Neither would happen; the web has no TP/SL edit on an open position'],
  ["Agents (demo, or a signed-in wallet once read) come from the plane's agent views: the web's state labels (Starting, Running, Paused, Held with its reason, Stopping, Stopped), -- for equity and PnL the plane has not reported, settings, rounds and activity as read; a wallet's agents are read only here", 'The agents are the account\'s, not the fixtures'],
  ["In demo, Approve starts the agent from the setup on screen as the web's draft (drafts/validate, deploy/prepare, /api/agent/check, the demo signer, /api/agent/send, deploy/confirm); Pause/Resume and Stop run the plane's controls; the stop sheet waits for the agent to read Stopped, then Withdraw signs the withdrawal (which returns the permission); an Arbitrage swap the agent waits for is signed by the demo signer", 'Demo agents run on the demo session, as on the web'],
  ["In demo, a Grid with geometric spacing is refused with the web's 'Not supported yet', a Grid with its stop off with 'The stop is always on.', a Futures DCA with its stop loss off or a field out of format with the web's form hint", 'The plane runs arithmetic grids with stops, and every DCA round has a stop loss'],
  ['A share button on an account agent\'s dashboard opens its PnL card (the web\'s agent card: strategy, market, side, run time, entry and mark, "As of" when the valuation is old)', 'The web offers the same card'],
  ['A demo session the server has ended leaves Demo Mode with the web\'s "This demo session has ended."', 'The web does the same'],
  ["Owner signing Phase B (docs/specs/mobile-owner-signing.md revision 4; OWNER_PHASE_B off until its tests pass): with it on, a signed-in wallet hires the strategies in PHASE_B_STRATEGIES live: opening Approve the agent checks the account as the web does and prepares the start with the plane, the sheet adds From your wallet, Agent key and how long the review stays valid, and Approve in wallet stays disabled until then; any other strategy still goes to Demo Mode", 'Real agents are reviewed with the plane numbers and signed in the wallet, as on the web'],
  ["With Phase B on, a wallet's own agents of those strategies get Pause, Resume and Stop (the plane's controls); the stop sheet waits for Stopped, then Withdraw signs the withdrawal, which returns the permission; when the plane refuses it because the account still holds something, the sheet offers Revoke in wallet; the newest stopped agent that still holds the permission stays listed until it is withdrawn", 'A user who stops an agent on the phone can finish there, as on the web'],
  ['The wallet sheet hides the sample transaction row for a signed-in wallet too', 'The row shows a fixed sample hash, never the real one'],
]

export function demoLogic(input) {
  let code = input
  const swap = (from, to) => {
    const n = code.split(from).length - 1
    if (n !== 1) throw new Error(`demo patch anchor found ${n} times: ${from.slice(0, 70)}`)
    code = code.replace(from, () => to)
  }

  // Try demo: open the web's demo session first, then the prototype's own demo state
  swap(
    "const go = () => { this.setState({ auth: 'in', demo: true }); this.toast('Demo mode, virtual USDC'); this.runPending(); };",
    "const go = () => { liveSessionReset(); demoBegin().then(() => { this.setState({ auth: 'in', demo: true }); this.toast('Demo mode, virtual USDC'); this.runPending(); }).catch((e) => this.toast(String((e && e.message) || e))); };",
  )
  // the Account demo switch: on starts the session, off ends it and returns to the wallet (if one is authorized) or to guest
  swap(
    "h.demoToggle = () => { const d = !S().demo; this.setState({ demo: d }); this.toast(d ? 'Demo mode on' : 'Demo mode off'); };",
    "h.demoToggle = () => { const d = !S().demo; if (d) { liveSessionReset(); demoBegin().then(() => { this.setState({ auth: 'in', demo: true }); this.toast('Demo mode on'); }).catch((e) => this.toast(String((e && e.message) || e))); } else { void demoExit(); this.leaveDemo(); this.toast('Demo mode off'); } };",
  )

  // cur(): in demo, the fixture positions, open order and agents are not the demo session's
  swap(
    '    return o;\n  }\n  guard(fn, why) {',
    "    if (o.demo) { o.closed = Object.assign({}, o.closed, { p1: true, p2: true }); o.ordersCancelled = true; }\n" +
      '    { const rowsA = this.acctAgentRows(o); if (rowsA) o.agents = rowsA; else if (o.demo) o.agents = []; }\n' +
      '    return o;\n  }\n  guard(fn, why) {',
  )
  // free margin: the account's (demo, or a signed-in wallet once read), less a margin this screen has just placed
  // (a signed-in wallet's free margin is 0 until read, never the design's sample)
  swap('  avail(s) { return AVAIL0', '  avail(s) { if (this.acctOn(s) && isFinite(accountAvail())) return accountAvail() - (s.placed ? s.placed.margin : 0); if (s.realWallet && !s.demo) return 0; return AVAIL0')
  // the margin share marks, their drag and Max fill the margin from that free margin, and leave the field alone while a
  // signed-in wallet's free margin is unknown
  swap(
    "    [0, 25, 50, 75, 100].forEach((p) => { h['pct_' + p] = () => this.setState({ marginStr: (Math.floor(this.avail(S()) * p) / 100).toFixed(2) }); });",
    "    [0, 25, 50, 75, 100].forEach((p) => { h['pct_' + p] = () => this.marginShare(p); });",
  )
  swap(
    '[0, 25, 50, 75, 100].forEach((m) => { if (Math.abs(p - m) <= 2) p = m; }); this.setState({ marginStr: (Math.floor(this.avail(S()) * p) / 100).toFixed(2) }); };',
    '[0, 25, 50, 75, 100].forEach((m) => { if (Math.abs(p - m) <= 2) p = m; }); this.marginShare(p); };',
  )
  swap('    h.useMax = () => this.setState({ marginStr: this.avail(S()).toFixed(2) });', '    h.useMax = () => this.marginShare(100);')
  // an account position ('a:<symbol>') behind the close and TP/SL sheets
  swap("  posRaw(s, key) { return key === 'p3' ? s.placed : POS[key]; }", "  posRaw(s, key) { if (typeof key === 'string' && key.indexOf('a:') === 0) return this.acctPosRaw(key.slice(2)); return key === 'p3' ? s.placed : POS[key]; }")
  // account positions join the position views, so the sheets find them
  swap(
    "if (s.placed) pv.p3 = this.posView(s, 'p3', s.placed);",
    "if (s.placed) pv.p3 = this.posView(s, 'p3', s.placed);\n    const acctSnap = this.acctOn(s) ? accountSnapshot() : null; if (acctSnap) acctSnap.positions.forEach((p) => { pv['a:' + p.symbol] = this.acctPosView(s, p); });",
  )

  // demo writes: an order, or closing an account position, runs the web's manual flow on the demo session while the
  // wallet sheet waits (the demo signer signs); anything else keeps the prototype's own wallet step
  swap(
    '  openWallet(forWhat) {\n',
    "  openWallet(forWhat) {\n    if (this.cur().demo && (forWhat === 'order' || (forWhat === 'close' && String(this.cur().closeKey).indexOf('a:') === 0))) { this.demoWrite(forWhat); return; }\n" +
      "    if (this.cur().demo && (forWhat === 'deploy' || (forWhat === 'stop' && this.demoAgentSel()))) { this.demoAgentWrite(forWhat); return; }\n" +
      // Phase B (revision 4): a signed-in wallet's start and withdrawal, signed in the wallet; never the simulated step
      "    if (!this.cur().demo && this.cur().realWallet && (forWhat === 'deploy' ? phaseBStrategy(this.cur().strat) : forWhat === 'stop' && !!this.liveAgentSel())) { this.liveAgentWrite(forWhat); return; }\n" +
      // an account position of a signed-in wallet: never the prototype's simulated wallet step (it would report a
      // close that did not happen); live closing comes with Phase A of the owner signing, switched off in this build
      "    if (!this.cur().demo && this.cur().realWallet && (forWhat === 'order' || (forWhat === 'close' && String(this.cur().closeKey).indexOf('a:') === 0))) { if (phaseEnabled('A')) this.liveWrite(forWhat); else this.closeSheet(() => this.toast(SIGNING_OFF_TEXT)); return; }\n" +
      // TP/SL on an open account position has no route on the web either (TP/SL go with a new order)
      "    if (forWhat === 'tpsl' && String(this.cur().ptKey).indexOf('a:') === 0) { this.closeSheet(() => this.toast('TP/SL on an open position is not available yet. Set them with a new order.', true)); return; }\n",
  )
  // Owner signing, Phase A (docs/specs/mobile-owner-signing.md; OWNER_PHASE_A is off in this build): a signed-in
  // wallet's order and funds actions reach the owner flows only while the switch is on; otherwise Demo Mode, as before
  // (the mobile session's guard, patched with its agreement)
  // Phase B (revision 4): a hire stays live while Phase B covers the strategy on screen (or, before the deploy page, any
  // Phase B strategy); otherwise Demo Mode, as before
  swap('if (c.realWallet && !c.demo) return this.toDemo(() => fn(...a));', "if (c.realWallet && !c.demo && !(phaseEnabled('A') && (why === 'order' || why === 'funds')) && !(why === 'hire' && this.liveHireOk(c))) return this.toDemo(() => fn(...a));")
  swap("    h.openConfirm = () => this.openSheet('confirm');", "    h.openConfirm = () => { this.openSheet('confirm'); this.liveReview('order'); };")
  swap("    h.openPerm = () => this.openSheet('perm');", "    h.openPerm = () => { this.openSheet('perm'); this.liveHireStart(); };")
  swap("'tpsl', 'opts', 'guide'].forEach((x) => { v.sh[x] = s.sheet === x; });", "'tpsl', 'opts', 'guide', 'swap'].forEach((x) => { v.sh[x] = s.sheet === x; });")
  swap(
    "    h.deposit = () => this.toast('Deposits are signed in your wallet');",
    "    h.deposit = () => { const c = this.cur(); if (!c.demo && c.realWallet && openFunding('deposit', c.realWallet)) return; this.toast('Deposits are signed in your wallet'); };",
  )
  // the empty account card's button: the Phoenix account setup for a signed-in wallet with Phase A on, else the ticket
  swap(
    '    v.empty = !s.hasAccount;',
    "    v.empty = !s.hasAccount;\n    { const setupOn = !!s.realWallet && !s.demo && phaseEnabled('A'); v.emptyText = setupOn ? 'Set up your Phoenix account, then deposit USDC to trade. 4lpha pays the setup fee.' : 'Browse markets and preview an order ticket now. Deposit USDC when you want to trade.'; v.emptyCta = setupOn ? 'Set up Phoenix account' : 'Preview a ticket'; }",
  )
  swap(
    "    h.deposit = () => { const c = this.cur(); if (!c.demo && c.realWallet && openFunding('deposit', c.realWallet)) return; this.toast('Deposits are signed in your wallet'); };",
    "    h.deposit = () => { const c = this.cur(); if (!c.demo && c.realWallet && openFunding('deposit', c.realWallet)) return; this.toast(c.demo ? 'Demo Mode has no deposits. Exit demo and connect a wallet to deposit USDC.' : 'Deposits are signed in your wallet.', 'info'); };\n    h.emptyAction = () => { const c = this.cur(); if (c.realWallet && !c.demo && phaseEnabled('A')) h.deposit(); else h.tab_trade(); };",
  )
  swap(
    "    h.withdraw = () => this.toast('Withdrawals are signed in your wallet');",
    "    h.withdraw = () => { const c = this.cur(); if (!c.demo && c.realWallet && openFunding('withdraw', c.realWallet)) return; this.toast(c.demo ? 'Demo Mode has no withdrawals. Exit demo and connect a wallet to withdraw USDC.' : 'Withdrawals are signed in your wallet.', 'info'); };",
  )
  // the live session (spec section 4): turning Demo Mode on through the mobile session's toDemo, or signing out,
  // forgets the verified session; signing out also clears the cookie jar
  swap('  toDemo(fn) {\n', '  toDemo(fn) {\n    liveSessionReset();\n')
  swap('    h.disconnect = () => { if (S().realWallet) void walletSignOut();', '    h.disconnect = () => { liveSignOut(); if (S().realWallet) void walletSignOut();')
  // closing a sheet ends the live review round: a wallet result for it is dropped (spec section 5)
  swap('  closeSheet(after) {\n', '  closeSheet(after) {\n    { const c1 = this.cur(); if (c1.liveQ || c1.liveH || c1.liveW || c1.liveS) { endReview(); this.setState({ liveQ: null, liveH: null, liveW: null, liveS: null }); } }\n')

  // demo agents: Pause/Resume and Stop on a demo agent run the plane's owner controls on the demo session; a signed-in
  // wallet's own agent with Phase B on runs the same controls live (revision 4)
  swap('    h.pause = () => {\n', '    h.pause = () => { if (this.demoAgentSel()) { this.demoPause(); return; } if (this.liveAgentSel()) { this.livePause(); return; }\n')
  swap("    h.openStop = () => { this.openSheet('stop', { stopStep: 0 });", "    h.openStop = () => { if (this.demoAgentSel()) { this.demoStop(); return; } if (this.liveAgentSel()) { this.liveStop(); return; } this.openSheet('stop', { stopStep: 0 });")
  // an account agent's row: the web's state label, -- for figures the plane has not reported, and its share card
  swap(
    '  agentView(s, a) {\n    const S = STRATS[a.strat];',
    '  agentView(s, a) { const r0 = this.agentView0(s, a); if (a.src) this.acctAgentView(s, a, r0); return r0; }\n  agentView0(s, a) {\n    const S = STRATS[a.strat];',
  )

  // follow the account: re-render on data, leave Demo Mode when its session has ended, rejoin an open demo at start
  swap('componentDidMount() { this.sigmaRestore();', 'componentDidMount() { this.sigmaRestore(); this.unsubAcct = accountSubscribe((e) => this.onAcct(e)); this.demoRejoin();')
  swap('componentWillUnmount() { if (this.sigmaStop) this.sigmaStop();', 'componentWillUnmount() { if (this.sigmaStop) this.sigmaStop(); if (this.unsubAcct) this.unsubAcct();')
  swap(
    '  reviewDraft(d) {\n',
    '  acctOn(s) { return !!(s.demo ? demoOwner() : s.realWallet); }\n' +
      '  marginShare(p) {\n' +
      '    const s = this.cur(); if (s.realWallet && !s.demo && !isFinite(accountAvail())) return;\n' +
      '    this.setState({ marginStr: (Math.floor(Math.max(0, this.avail(s)) * p) / 100).toFixed(2) });\n' +
      '  }\n' +
      '  demoWrite(f) {\n' +
      "    const s = this.cur(); this.openSheet('wallet', { wallet: 'wait', walletFor: f, demoRest: null });\n" +
      "    const k = this.ticket(s); const px = (n) => this.px(s.sym, n).replace(/,/g, '');\n" +
      "    const tp = s.tpsl && k.tpOk ? (s.tpUnit === 'price' ? String(s.tpStr) : px(k.tpPx)) : null; const sl = s.tpsl && k.slOk ? (s.slUnit === 'price' ? String(s.slStr) : px(k.slPx)) : null;\n" +
      "    const raw = f === 'close' ? this.posRaw(s, s.closeKey) : null;\n" +
      "    if (f === 'close') { const snapC = accountSnapshot(); const pc = snapC && snapC.positions.find((x) => raw && x.symbol === raw.sym); this.setState({ demoClosed: pc ? { size: pc.size + ' ' + pc.symbol, mark: pc.markPrice } : null }); }\n" +
      "    if (f === 'order') noteOrderLeverage(demoOwner(), s.sym, s.side, k.lev, s.otype === 'limit', this.openSize(s.sym, s.side), this.openSize(s.sym, s.side === 'long' ? 'short' : 'long') > 0);\n" +
      "    const job = f === 'order' ? demoOrder({ symbol: s.sym, side: s.side, type: s.otype, margin: String(s.marginStr), leverage: k.lev, limitPrice: s.otype === 'limit' ? String(s.limitStr) : null, takeProfit: tp, stopLoss: sl, slippagePct: s.slip ? num(s.slipStr) : null }) : demoClose(raw ? raw.sym : '');\n" +
      "    const lim = f === 'order' && s.otype === 'limit' ? Number(String(s.limitStr).replace(/,/g, '')) : NaN;\n" +
      "    job.then(() => accountRefresh()).then(() => { const c = this.cur(); if (c.sheet !== 'wallet') return; const snapR = accountSnapshot(); const rest = isFinite(lim) && snapR ? snapR.orders.find((o) => o.symbol === s.sym && Number(String(o.price).replace(/,/g, '')) === lim) : null;\n" +
      "      this.setState(f === 'order' ? { wallet: 'ok', ttab: rest ? 'orders' : 'positions', demoRest: rest ? rest.price : null } : { wallet: 'ok' }); })\n" +
      "      .catch((e) => { if (f === 'order') dropOrderLeverage(demoOwner(), s.sym, s.side); accountRefresh(); this.closeSheet(() => this.toast(String((e && e.message) || e))); });\n" +
      '  }\n' +
      '  leaveDemo() {\n' +
      "    const w = this.cur().realWallet || (walletSigner() && walletSigner().address) || null;\n" +
      "    this.setState(w ? { demo: false, auth: 'in', realWallet: w, tpsl: false } : { demo: false, auth: 'guest', tpsl: false });\n" +
      '  }\n' +
      '  onAcct(e) {\n' +
      "    if (e === 'demo_ended') { if (this.cur().demo) { demoForget(); this.leaveDemo(); this.toast(DEMO_ENDED_TEXT); } return; }\n" +
      '    this.setState({ av: Date.now() }); this.demoSwaps();\n' +
      '  }\n' +
      '  demoRejoin() {\n' +
      "    const s = this.cur(); if (s.demo || s.realWallet || (this.props.start && this.props.start !== 'guest')) return;\n" +
      "    demoResume().then((owner) => { const c = this.cur(); if (owner && !c.demo && !c.realWallet) this.setState({ auth: 'in', demo: true }); });\n" +
      '  }\n' +
      '  acctPosRaw(sym) {\n' +
      '    const snap = accountSnapshot(); const p = snap && snap.positions.find((x) => x.symbol === sym); if (!p) return null;\n' +
      '    const lev = Number(p.leverage); return { sym: p.symbol, side: p.side, lev: isFinite(lev) && lev >= 1 ? Math.round(lev) : 1, size: Number(p.size), entry: Number(p.entryPrice) };\n' +
      '  }\n' +
      // the size open on a side of a market in the followed account (0 when none), noted with an order's leverage
      '  openSize(sym, side) {\n' +
      "    const snap = accountSnapshot(); const p = snap && snap.positions.find((x) => x.symbol === sym && x.side === side); const n = p ? Number(String(p.size).replace(/,/g, '')) : 0; return isFinite(n) && n > 0 ? n : 0;\n" +
      '  }\n' +
      '  acctMarginRatio() {\n' +
      "    const snap = accountSnapshot(); if (!snap || !(snap.equity > 0)) return NaN; let mm = 0;\n" +
      "    for (const q of snap.positions) { const mx = MK[q.symbol] ? MK[q.symbol].max : NaN; const n = Number(String(q.size).replace(/,/g, '')) * Number(String(q.markPrice).replace(/,/g, '')); if (!(mx > 0) || !isFinite(n)) return NaN; mm += n * 0.5 / mx; }\n" +
      '    return mm / snap.equity * 100;\n' +
      '  }\n' +
      '  acctPosView(s, p) {\n' +
      "    const key = 'a:' + p.symbol; const pnl = Number(p.unrealizedPnlMicro) / 1e6; const lev = Number(p.leverage);\n" +
      // operator 2026-12-11: the leverage the position was opened with on this phone, its margin (notional at entry /
      // leverage) and ROI; the account's leverage when the phone did not open it (src/live/poslev.ts)
      "    const nb = (x) => Number(String(x).replace(/,/g, '')); const levC = positionLeverage(s.demo ? demoOwner() : (s.realWallet || null), p.symbol, p.side);\n" +
      "    const marginC = levC ? nb(p.size) * nb(p.entryPrice) / levC : NaN; const roiC = marginC > 0 && isFinite(pnl) ? pnl / marginC * 100 : NaN; const mr = this.acctMarginRatio();\n" +
      "    const levTxt = levC ? leverageText(levC) : isFinite(lev) && lev > 0 ? (lev >= 10 ? lev.toFixed(0) : lev.toFixed(1)) + 'x' : '';\n" +
      "    const tpsl = p.tp || p.sl ? [p.tp ? 'TP $' + p.tp : '', p.sl ? 'SL $' + p.sl : ''].filter(Boolean).join(' \\u00b7 ') : '';\n" +
      '    return {\n' +
      "      icon: ICON[p.symbol] || '', sym: p.symbol, sideLabel: (p.side === 'long' ? 'Long ' : 'Short ') + levTxt, sideCls: p.side === 'long' ? 'up' : 'dn',\n" +
      "      pnl: isFinite(pnl) ? sUsd(pnl) : '--', roi: isFinite(roiC) ? sPct(roiC, 2) : '--', pnlCls: tone(pnl), size: p.size + ' ' + p.symbol,\n" +
      "      margin: isFinite(marginC) ? usd(marginC) : '--', mratio: isFinite(mr) ? mr.toFixed(2) + '%' : '--', entry: p.entryPrice, mark: p.markPrice, liq: p.liquidationPrice || '--', value: 0, pnlN: isFinite(pnl) ? pnl : 0, marginN: isFinite(marginC) ? marginC : NaN,\n" +
      '      hasTp: !!tpsl, tpsl: tpsl,\n' +
      "      canShare: !!positionCard(p, !!s.demo, levC), shareLabel: s.demo ? 'Share demo PnL card' : 'Share PnL card', share: () => { const card = positionCard(p, !!s.demo, levC); if (card) openPnlShare(card); },\n" +
      "      close: () => { this.openSheet('close', { closeKey: key }); this.liveReview('close', key); },\n" +
      "      tpslOpen: () => this.openSheet('tpsl', { ptKey: key, ptTp: p.tp ? String(p.tp).replace(/,/g, '') : '', ptSl: p.sl ? String(p.sl).replace(/,/g, '') : '', ptTpU: 'price', ptSlU: 'price' }),\n" +
      "      openTrade: () => this.setState({ tab: 'trade', ttab: 'positions', stack: [] })\n" +
      '    };\n' +
      '  }\n' +
      '  acctOrdView(s, o) {\n' +
      "    const rest = Number(o.size); const done = Number(o.filled) || 0; const all = rest + done; const buy = o.side === 'buy' || o.side === 'long';\n" +
      "    const dp = Math.max((String(o.size).split('.')[1] || '').length, (String(o.filled).split('.')[1] || '').length);\n" +
      '    return {\n' +
      "      icon: ICON[o.symbol] || '', sym: o.symbol, sideLabel: buy ? 'Buy' : 'Sell', sideCls: buy ? 'up' : 'dn', type: 'Limit' + (o.reduceOnly ? ' \\u00b7 Reduce only' : ''),\n" +
      "      part: done > 0, filled: done > 0 ? o.filled : '0', total: (done > 0 && isFinite(all) ? all.toFixed(dp) : o.size) + ' ' + o.symbol,\n" +
      "      pct: all > 0 ? (done / all * 100).toFixed(1) : '0.0', price: o.price, canCancel: !!s.demo, cancel: () => this.demoCancelOrd(o)\n" +
      '    };\n' +
      '  }\n' +
      // ----- account agents (demo, or a signed-in wallet once read) -----
      '  acctAgentRows(o) {\n' +
      '    if (!(o.demo ? demoOwner() : o.realWallet)) return null;\n' +
      '    const list = accountAgents(); if (!list) return null;\n' +
      "    const keep = o.stack && o.stack.indexOf('dashboard') >= 0 ? o.agentSel : null;\n" +
      // Phase B: the newest stopped agent that still holds the permission stays listed until it is withdrawn
      "    const keepW = !o.demo && o.realWallet ? liveWithdrawOpen(o.realWallet) : null; if (!o.demo && o.realWallet) liveAgentsTick(o.realWallet, () => this.setState({ av: Date.now() }), (a, kind, key) => this.liveSwapOffer(a, kind, key));\n" +
      '    const stamp = accountStamp(); const c = this.agCache;\n' +
      '    if (c && c.stamp === stamp && c.demo === !!o.demo && c.keep === keep && c.keepW === keepW) return c.rows;\n' +
      '    const rows = listedAgents(list, keep).concat(keepW && keepW !== keep ? list.filter((a) => a.agentId === keepW && a.state === \'stopped\') : []).map((a) => agentRow(a, accountActivity(a.agentId), !!o.demo));\n' +
      '    this.agCache = { stamp: stamp, demo: !!o.demo, keep: keep, keepW: keepW, rows: rows }; return rows;\n' +
      '  }\n' +
      '  acctAgentView(s, a, r) {\n' +
      "    r.status = a.stateText; r.statusNote = a.stateNote; r.dot = a.state === 'running' ? '#2FD48C' : '#A3ADB6';\n" +
      "    if (!a.eqKnown) { r.eq = '--'; r.eqH = s.hide ? '******' : '--'; r.pnl = '--'; r.pnlPct = '--'; r.pnlCls = ''; }\n" +
      // the card with the market's mark, as the web passes it (agentCardPrices' marketMark)
    "    const card = MK[a.market] ? agentCard(a.src, !!s.demo, this.mkt(s, a.market).mark) : a.card;\n" +
      "    r.canShare = !!card; r.shareLabel = s.demo ? 'Share demo PnL card' : 'Share PnL card'; r.share = () => { if (card) openPnlShare(card); };\n" +
      '  }\n' +
      '  demoAgentSel() { const s = this.cur(); if (!s.demo) return null; const a = s.agents.find((x) => x.id === s.agentSel); return a && a.src ? a : null; }\n' +
      '  demoPause() {\n' +
      "    const a = this.demoAgentSel(); if (!a || this.demoBusy) return; this.demoBusy = true; const resume = a.state === 'paused';\n" +
      "    demoControl(a.id, resume ? 'resume' : 'pause').then(() => accountRefresh()).then(() => { this.demoBusy = false; this.toast(resume ? 'Agent resumed' : 'Paused. Orders cancelled; the position and its stop stay.'); })\n" +
      '      .catch((e) => { this.demoBusy = false; this.toast(String((e && e.message) || e)); });\n' +
      '  }\n' +
      // Stop: the plane flattens the agent's account; the sheet moves to the withdrawal once the agent reads stopped
      '  demoStop() {\n' +
      "    const a = this.demoAgentSel(); if (!a) return; const id = a.id; this.openSheet('stop', { stopStep: 0, demoStuck: false });\n" +
      // an Arbitrage agent held as spot_residual after its swap back cannot reach 'stopped' (a remainder the swap could not take):
      // the next step is then the revoke, which moves its account to the main demo account (Fable audit 2026-12-11)
      "    const agent = () => (accountAgents() || []).find((y) => y.agentId === id);\n" +
      "    const stopped = () => { const x = agent(); return !!x && (x.state === 'stopped' || (x.state === 'stopping' && x.heldReason === 'spot_residual')); };\n" +
      "    const wait = () => { if (this.cur().sheet !== 'stop') return; if (stopped()) { const x = agent(); this.setState({ stopStep: 1, demoStuck: !!x && x.state !== 'stopped' }); return; } this.later(() => { accountRefresh().then(wait); }, 2000); };\n" +
      "    (a.state === 'stopped' || a.state === 'stopping' ? Promise.resolve() : demoControl(id, 'stop')).then(() => accountRefresh()).then(wait)\n" +
      '      .catch((e) => this.closeSheet(() => this.toast(String((e && e.message) || e))));\n' +
      '  }\n' +
      // Start (the setup on screen as the web's draft) or the withdrawal, signed by the demo signer while the wallet sheet waits
      '  demoAgentWrite(f) {\n' +
      '    const s = this.cur(); let job;\n' +
      "    if (f === 'deploy') { let d; try { d = this.demoDraft(s); } catch (e) { this.toast(String((e && e.message) || e)); return; } job = demoDeploy(d); }\n" +
      '    else { const a = this.demoAgentSel(); if (!a) return; job = demoWithdraw(a.id, !!this.cur().demoStuck).then((how) => { this.setState({ demoRevoked: how === \'revoked\' }); return a.id; }); }\n' +
      "    this.openSheet('wallet', { wallet: 'wait', walletFor: f, demoRevoked: false });\n" +
      "    job.then((id) => accountRefresh().then(() => id)).then((id) => { const c = this.cur(); if (c.sheet !== 'wallet') return; this.setState(f === 'deploy' ? { wallet: 'ok', agentSel: id, pubRun: null, btab: 'activity' } : { wallet: 'ok' }); })\n" +
      '      .catch((e) => { accountRefresh(); this.closeSheet(() => this.toast(String((e && e.message) || e))); });\n' +
      '  }\n' +
      // the web's drafts (web/lib/agent/dca.ts dcaDraft, the Grid Manual tab, Arbitrage and Smart Switch by safety level)
      // the plane's estimate for the Arbitrage or Smart Switch draft on the hire page (Demo Mode; refreshed each minute)
      '  deployEstimate(s) {\n' +
      "    const top = (s.stack || [])[(s.stack || []).length - 1]; if (!(s.demo || (s.realWallet && phaseBStrategy(s.strat))) || top !== 'deploy' || (s.strat !== 'neutral-carry' && s.strat !== 'regime')) return null;\n" +
      "    let d; try { d = this.demoDraft(Object.assign({}, s, { mAmt: '20' })); } catch (e) { return null; }\n" +
      '    const key = JSON.stringify(d); const c = this._pe && this._pe.key === key ? this._pe : null;\n' +
      '    if ((!c || Date.now() - c.at > 60000) && this._peBusy !== key) {\n' +
      '      this._peBusy = key;\n' +
      '      const done = (est) => { if (this._peBusy === key) this._peBusy = null; this._pe = { key: key, at: Date.now(), est: est }; this.setState({ peAt: Date.now() }); };\n' +
      '      demoEstimate(d).then(done).catch(() => done(c ? c.est : null));\n' +
      '    }\n' +
      '    return c ? c.est : null;\n' +
      '  }\n' +
      '  demoDraft(s) {\n' +
      "    const t = String(s.mAmt).trim(); if (!/^\\d{1,12}(\\.\\d{1,6})?$/.test(t)) throw new Error('Agents need at least ' + AGENT_MIN + ' USDC.');\n" +
      "    const [aw, af = ''] = t.split('.'); const amountMicro = (BigInt(aw) * 1000000n + BigInt((af + '000000').slice(0, 6))).toString();\n" +
      "    if (s.strat === 'grid') {\n" +
      "      if (s.mGmode === 'geo') throw new Error('Geometric: Not supported yet');\n" +
      "      if (!s.mStopOn) throw new Error('The stop is always on.');\n" +
      '      const mkp = this.mkt(s, s.dmkt).mark; const dp = MK[s.dmkt].dp;\n' +
      '      const lo = s.mLo || (mkp * 0.85).toFixed(dp); const hi = s.mHi || (mkp * 1.15).toFixed(dp); const gn = Math.max(2, Math.min(40, Math.round(num(s.mGrids)) || 16));\n' +
      "      return Object.assign({ strategyId: 'grid', market: s.dmkt, range: { lowerPrice: String(lo), upperPrice: String(hi), gridCount: gn } }, s.mStopLo && s.mStopHi ? { stops: { lowerPrice: String(s.mStopLo), upperPrice: String(s.mStopHi) } } : {}, { amountMicro: amountMicro });\n" +
      '    }\n' +
      "    if (s.strat === 'futures-dca') {\n" +
      "      if (!s.mSlOn) throw new Error('Stop loss: 3% to 25%, at most two decimals');\n" +
      "      const bps = (x) => { const v = String(x).trim(); if (!/^\\d{1,3}(\\.\\d{1,2})?$/.test(v)) return null; const [w, f2 = ''] = v.split('.'); return Number(w) * 100 + Number((f2 + '00').slice(0, 2)); };\n" +
      '      const whole = (x) => { const v = String(x).trim(); return /^[1-9]\\d{0,2}$/.test(v) ? Number(v) : null; };\n' +
      '      const p = { stepBps: bps(s.mStep), stepScalePct: whole(s.mScale), adds: whole(s.mAdds), baseWeight: whole(s.mBaseW), addWeight: whole(s.mAddW), takeProfitBps: bps(s.mTp), stopLossBps: bps(s.mSl) };\n' +
      "      const hint = { stepBps: 'Step: 0.5% to 5%, at most two decimals', stepScalePct: 'Step scale: 1.00 to 1.50', adds: 'Add orders: 1 to 10', baseWeight: 'Base share: a whole number from 1 to 100', addWeight: 'Add share: a whole number from 1 to 100', takeProfitBps: 'Take profit: 0.5% to 5%, at most two decimals', stopLossBps: 'Stop loss: 3% to 25%, at most two decimals' };\n" +
      '      for (const k of Object.keys(p)) if (p[k] === null) throw new Error(hint[k]);\n' +
      '      const named = DCA_SHAPES.find((n) => Object.keys(p).every((k) => n[k] === p[k]));\n' +
      "      return named ? { strategyId: 'futures-dca', market: s.dmkt, side: s.dside, shape: named.id, params: { leverage: s.mLev }, amountMicro: amountMicro }\n" +
      "        : { strategyId: 'futures-dca', market: s.dmkt, side: s.dside, shape: 'custom', params: Object.assign({ leverage: s.mLev }, p), amountMicro: amountMicro };\n" +
      '    }\n' +
      // the plane's preset id: the safety level, HYPE adds "-hype" (web/lib/agent/regime.ts, CarryDetail)
      "    const level = s.dmkt === 'HYPE' ? s.mLevel + '-hype' : s.mLevel;\n" +
      "    if (s.strat === 'neutral-carry') return { strategyId: 'neutral-carry', market: s.dmkt, preset: level, params: {}, amountMicro: amountMicro };\n" +
      "    return { strategyId: 'regime', market: s.dmkt, preset: level, amountMicro: amountMicro };\n" +
      '  }\n' +
      // Demo Mode signs an agent's pending swap (Arbitrage in and out) itself, as the web's demo wallet does
      '  demoSwaps() {\n' +
      '    const s = this.cur(); if (!s.demo) return;\n' +
      "    (accountAgents() || []).forEach((a) => { if (a.heldReason !== 'swap_in_pending' && a.heldReason !== 'swap_out_pending') return;\n" +
      "      demoSwap(a.agentId).then(() => accountRefresh()).catch((e) => { const k = 'sw' + a.agentId; const t = Date.now(); if (!this.swErr || !this.swErr[k] || t - this.swErr[k] > 30000) { this.swErr = Object.assign({}, this.swErr, { [k]: t }); this.toast(String((e && e.message) || e)); } }); });\n" +
      '  }\n' +
      // ----- owner signing, Phase A (signed-in wallet, OWNER_PHASE_A) -----
      // the web's draft from the ticket (the user's own fields; TP/SL as prices, as the demo order sends them)
      '  liveDraft(s) {\n' +
      "    const k = this.ticket(s); const px = (n) => this.px(s.sym, n).replace(/,/g, '');\n" +
      "    const tp = s.tpsl && k.tpOk ? (s.tpUnit === 'price' ? String(s.tpStr) : px(k.tpPx)) : null; const sl = s.tpsl && k.slOk ? (s.slUnit === 'price' ? String(s.slStr) : px(k.slPx)) : null;\n" +
      '    const slip = s.slip ? Math.min(300, Math.max(10, Math.round(num(s.slipStr) * 100))) : 300;\n' +
      "    return { symbol: s.sym, action: 'order', side: s.side === 'long' ? 'buy' : 'sell', type: s.otype, margin: String(s.marginStr), leverage: Math.max(1, Math.round(k.lev)), limitPrice: s.otype === 'limit' ? String(s.limitStr) : null, stopLoss: sl, takeProfit: tp, slippageBps: isFinite(slip) ? slip : 300, id: null, postOnly: false };\n" +
      '  }\n' +
      // a review round with the plane's quote (ruling 11): the confirm or close sheet shows the plane's numbers
      '  liveReview(kind, key) {\n' +
      "    const s = this.cur(); if (s.demo || !s.realWallet || !phaseEnabled('A')) return;\n" +
      // the phone would turn a TP/SL percent into a price and the review does not show the plane's trigger yet
      "    if (kind === 'order' && s.tpsl) { this.closeSheet(() => this.toast('TP/SL with a wallet order is not available yet. Turn it off to continue.', true)); return; }\n" +
      '    const owner = s.realWallet; const signer = walletSigner(); const rid = newReview();\n' +
      "    let draft; if (kind === 'order') draft = this.liveDraft(s); else { const raw = this.posRaw(s, key); if (!raw) return; draft = { symbol: raw.sym, action: 'close', side: 'buy', type: 'market', margin: '', leverage: 1, limitPrice: null, stopLoss: null, takeProfit: null, slippageBps: 100, id: null, postOnly: false }; }\n" +
      '    this.setState({ liveQ: { rid: rid, draft: draft, quote: null, account: null } });\n' +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && !!c.liveQ && c.liveQ.rid === rid; };\n' +
      '    ensureLiveSession(signer, current).then(() => Promise.all([liveQuote(draft), verifyLiveOwner(owner)]))\n' +
      '      .then(([quote, account]) => { if (current()) this.setState({ liveQ: { rid: rid, draft: draft, quote: quote, account: account } }); })\n' +
      '      .catch((e) => { if (current()) this.closeSheet(() => this.toast(String((e && e.message) || e))); });\n' +
      '  }\n' +
      // the reviewed order or close, signed in the wallet and submitted (./live/owner.ts liveOrder)
      '  liveWrite(f) {\n' +
      '    const s = this.cur(); const q = s.liveQ; if (!q || !q.quote || !q.account) return;\n' +
      '    const owner = s.realWallet; const rid = q.rid; const signer = walletSigner();\n' +
      "    this.openSheet('wallet', { wallet: 'wait', walletFor: f });\n" +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && !!c.liveQ && c.liveQ.rid === rid; };\n' +
      "    const levSide = q.draft.side === 'buy' ? 'long' : 'short'; if (f === 'order') noteOrderLeverage(owner, q.draft.symbol, levSide, q.draft.leverage, q.draft.type === 'limit', this.openSize(q.draft.symbol, levSide), this.openSize(q.draft.symbol, levSide === 'long' ? 'short' : 'long') > 0);\n" +
      '    liveOrder(signer, rid, current, q.draft, q.quote, q.account, !!(q.quote && q.quote.walletAssertions === true))\n' +
      "      .then((op) => { accountRefresh(); if (!op || op.status !== 'confirmed') throw new Error(liveResultText(op)); const c = this.cur(); if (c.sheet === 'wallet') this.setState(f === 'order' ? { wallet: 'ok', ttab: 'positions' } : { wallet: 'ok' }); })\n" +
      "      .catch((e) => { if (f === 'order') dropOrderLeverage(owner, q.draft.symbol, levSide); accountRefresh(); this.closeSheet(() => this.toast(String((e && e.message) || e))); });\n" +
      '  }\n' +
      // ----- owner signing, Phase B (signed-in wallet, OWNER_PHASE_B, docs/specs/mobile-owner-signing.md revision 4) -----
      // a hire stays live on the deploy page for a Phase B strategy; before it, for any Phase B strategy
      '  liveHireOk(c) {\n' +
      "    const top = (c.stack || [])[(c.stack || []).length - 1];\n" +
      "    return top === 'deploy' ? phaseBStrategy(c.strat) : PHASE_B_STRATEGIES.some((x) => phaseBStrategy(x));\n" +
      '  }\n' +
      // Approve the agent: the account pre-checks and the plane's prepared start for the setup on screen (nothing is signed
      // but, when needed, the plane sign-in message); the sheet shows the plane's numbers once they arrive
      '  liveHireStart() {\n' +
      "    const s = this.cur(); if (s.demo || !s.realWallet || !phaseBStrategy(s.strat)) return;\n" +
      '    const owner = s.realWallet; const signer = walletSigner(); const rid = newReview();\n' +
      "    let draft; try { draft = this.demoDraft(s); } catch (e) { this.closeSheet(() => this.toast(String((e && e.message) || e))); return; }\n" +
      "    this.setState({ liveH: { rid: rid, review: null, note: 'Checking with 4lpha' } });\n" +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && !!c.liveH && c.liveH.rid === rid; };\n' +
      '    liveHireReview(signer, rid, current, draft, String(s.mAmt))\n' +
      "      .then((r) => { if (current()) { this.setState({ liveH: { rid: rid, review: r, note: '' } }); this.liveHireClock(rid); } })\n" +
      '      .catch((e) => { if (current()) this.closeSheet(() => this.toast(agentErrorText(e), true)); });\n' +
      '  }\n' +
      // the review's "Valid N s" line, once a second while the sheet shows this review
      '  liveHireClock(rid) {\n' +
      "    const c = this.cur(); if (c.sheet !== 'perm' || !c.liveH || c.liveH.rid !== rid) return;\n" +
      '    this.setState({ permTick: Date.now() }); this.later(() => this.liveHireClock(rid), 1000);\n' +
      '  }\n' +
      // the start (from the approve sheet) or the withdrawal (from the stop sheet), signed in the wallet
      '  liveAgentWrite(f) {\n' +
      '    const s = this.cur(); const owner = s.realWallet; const signer = walletSigner();\n' +
      "    if (f === 'deploy') {\n" +
      '      const h0 = s.liveH; if (!h0 || !h0.review) return;\n' +
      "      if (Date.now() >= h0.review.expiresAt) { this.liveHireStart(); this.toast('This review expired. Check the new one, then approve again.'); return; }\n" +
      '      const rid = h0.rid; const r = h0.review;\n' +
      '      const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && !!c.liveH && c.liveH.rid === rid; };\n' +
      "      this.openSheet('wallet', { wallet: 'wait', walletFor: 'deploy', liveRevoked: false });\n" +
      "      liveHire(signer, r, current).then((res) => accountRefresh().then(() => res)).then((res) => { if (!res.ok) throw new Error(res.text); const c = this.cur(); if (c.sheet === 'wallet') this.setState({ wallet: 'ok', agentSel: res.agentId, pubRun: null, btab: 'activity', liveAfterHire: r.strategyId === 'neutral-carry' ? { agentId: res.agentId, strategyId: r.strategyId } : null }); })\n" +
      '        .catch((e) => { accountRefresh(); this.closeSheet(() => this.toast(agentErrorText(e), true)); });\n' +
      '      return;\n' +
      '    }\n' +
      "    const a = this.liveAgentSel(); if (!a) return; const mode = s.liveRevoke ? 'revoke' : 'withdraw'; const rid = newReview();\n" +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && c.liveW === rid; };\n' +
      "    this.openSheet('wallet', { wallet: 'wait', walletFor: 'stop', liveW: rid, liveRevoked: mode === 'revoke', liveWAmt: null });\n" +
      "    liveWithdraw(signer, rid, current, a.id, a.src.strategyId, mode, undefined, (m) => { if (current()) this.setState({ liveWAmt: usd(Number(m) / 1e6) }); }).then((res) => { accountRefresh(); if (!res.ok) throw new Error(res.text); const c = this.cur(); if (c.sheet === 'wallet') this.setState({ wallet: 'ok' }); })\n" +
      '      .catch((e) => { accountRefresh();\n' +
      "        if (e instanceof RevokeOffer) { this.closeSheet(() => this.openSheet('stop', { stopStep: 1, liveRevoke: true, liveRevokeWhy: e.message })); return; }\n" +
      '        this.closeSheet(() => this.toast(agentErrorText(e), true)); });\n' +
      '  }\n' +
      // B2: the swap an agent waits for (spec B.9): the plane's prepared swap, checked, with what the owner gives and gets at
      // least; nothing is signed without the tap on Sign the swap. Not ready yet (the worker, Phoenix data) tries again for 5 minutes
      '  liveSwapOpen(agentId, strategyId, kind, next, auto) {\n' +
      "    const s = this.cur(); if (s.demo || !s.realWallet || !phaseBStrategy(strategyId)) return;\n" +
      '    const owner = s.realWallet; const signer = walletSigner(); const rid = newReview(); const until = Date.now() + 5 * 60000;\n' +
      "    this.openSheet('swap', { liveS: { rid: rid, agentId: agentId, strategyId: strategyId, kind: kind, next: next || null, review: null, note: 'Waiting for the agent' } });\n" +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && !!c.liveS && c.liveS.rid === rid; };\n' +
      '    const tryOnce = () => { if (!current()) return;\n' +
      '      liveSwapReview(signer, rid, current, agentId, strategyId, kind, !auto)\n' +
      "        .then((r) => { if (current()) { this.setState({ liveS: Object.assign({}, this.cur().liveS, { review: r, note: '' }) }); this.liveSwapClock(rid); } })\n" +
      "        .catch((e) => { if (!current()) return; if ((e instanceof SwapNotReady || swapRetriable(e)) && Date.now() < until) { this.later(tryOnce, 4000); return; } this.closeSheet(() => this.toast(agentErrorText(e) + ' You can sign it again from the agent page.', true)); }); };\n" +
      '    tryOnce();\n' +
      '  }\n' +
      // offered once per agent, kind and deadline (the web's offeredSwaps), and only while no sheet is open
      '  liveSwapOffer(a, kind, key) {\n' +
      '    this._swOffered = this._swOffered || {}; const c = this.cur(); if (this._swOffered[key] || c.sheet || c.demo || !c.realWallet) return;\n' +
      '    this._swOffered[key] = true; this.liveSwapOpen(a.agentId, a.strategyId, kind, null, true);\n' +
      '  }\n' +
      '  liveSwapClock(rid) {\n' +
      "    const c = this.cur(); if (c.sheet !== 'swap' || !c.liveS || c.liveS.rid !== rid) return;\n" +
      '    this.setState({ permTick: Date.now() }); this.later(() => this.liveSwapClock(rid), 1000);\n' +
      '  }\n' +
      '  liveSwapWrite() {\n' +
      '    const s = this.cur(); const W = s.liveS; if (!W || !W.review) return; const owner = s.realWallet;\n' +
      "    if (Date.now() >= W.review.expiresAt) { this.liveSwapOpen(W.agentId, W.strategyId, W.kind, W.next); this.toast('This review expired. Check the new one, then sign again.'); return; }\n" +
      '    const rid = W.rid; const r = W.review; const next = W.next ? { kind: W.next, agentId: W.agentId } : null;\n' +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && !!c.liveS && c.liveS.rid === rid; };\n' +
      "    this.openSheet('wallet', { wallet: 'wait', walletFor: 'swap', liveSwapText: '', liveSwapNext: null });\n" +
      "    liveSwap(walletSigner(), r, current).then((res) => accountRefresh().then(() => res)).then((res) => { if (!res.ok) throw new Error(res.text); const c = this.cur(); if (c.sheet === 'wallet') this.setState({ wallet: 'ok', liveSwapText: res.text, liveSwapNext: next }); })\n" +
      "      .catch((e) => { accountRefresh(); this.closeSheet(() => this.toast(agentErrorText(e) + ' You can sign it again from the agent page.', true)); });\n" +
      '  }\n' +
      // after the swap: the stop sheet comes back when the swap was its swap back
      '  liveSwapDone() {\n' +
      "    const c = this.cur(); const n = c.liveSwapNext; this.setState({ liveSwapNext: null }); this.toast(c.liveSwapText || 'Swap signed.');\n" +
      "    if (n && n.kind === 'stop' && c.agentSel === n.agentId) this.later(() => this.liveStop(), 400);\n" +
      '  }\n' +
      // revision 5 (B5.2): the swap a live agent waits for, from its row (the public read's heldReason), or null
      '  liveSwapAsk(a) {\n' +
      "    const h = a && a.src ? a.src.heldReason : null; return h === 'swap_in_pending' ? 'swap_in' : h === 'swap_out_pending' ? 'swap_out' : null;\n" +
      '  }\n' +
      // a wallet's own agent the phone may control live: a Phase B strategy, not ended (or ended and still holding the permission)
      '  liveCtlOk(s, a) {\n' +
      "    return !s.demo && !!s.realWallet && !!a && phaseBStrategy(a.strategyId) && (a.state !== 'stopped' || liveWithdrawOpen(s.realWallet) === a.agentId);\n" +
      '  }\n' +
      '  liveAgentSel() { const s = this.cur(); if (s.demo || !s.realWallet) return null; const a = s.agents.find((x) => x.id === s.agentSel); return a && a.src && this.liveCtlOk(s, a.src) ? a : null; }\n' +
      '  livePause() {\n' +
      "    const a = this.liveAgentSel(); if (!a || this.demoBusy) return;\n" +
      "    { const wk = this.liveSwapAsk(a); if (wk) { this.liveSwapOpen(a.id, a.src.strategyId, wk, wk === 'swap_out' && a.src.strategyId === 'neutral-carry' ? 'stop' : null); return; } }\n" +
      "    this.demoBusy = true; const resume = a.state === 'paused'; const owner = this.cur().realWallet;\n" +
      '    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo; };\n' +
      "    liveControl(walletSigner(), current, a.id, a.src.strategyId, resume ? 'resume' : 'pause').then(() => accountRefresh()).then(() => { this.demoBusy = false; this.toast(resume ? 'Agent resumed' : 'Paused. Orders cancelled; the position and its stop stay.'); })\n" +
      '      .catch((e) => { this.demoBusy = false; this.toast(agentErrorText(e), true); });\n' +
      '  }\n' +
      // Stop: the plane flattens the agent; the sheet moves to the withdrawal once the agent reads stopped
      '  liveStop() {\n' +
      "    const a = this.liveAgentSel(); if (!a) return; const id = a.id; const st = a.src.strategyId; const owner = this.cur().realWallet;\n" +
      "    this.openSheet('stop', { stopStep: 0, liveRevoke: false, liveRevokeWhy: '' });\n" +
      "    const current = () => { const c = this.cur(); return c.realWallet === owner && !c.demo && c.sheet === 'stop'; };\n" +
      "    const wait = () => { if (!current()) return; liveAgentRead(owner, id).then((x) => { if (!current()) return; if (x.state === 'stopped') { liveMarkStopped(owner, id); this.setState({ stopStep: 1 }); accountRefresh(); return; }\n" +
      // B2: the swap back the agent waits for opens its own sheet; a remainder the swap back could not take ends in a revoke
      "        if (swapWanted(x) === 'swap_out') { this.liveSwapOpen(id, st, 'swap_out', 'stop'); return; }\n" +
      "        if (x.state === 'stopping' && x.heldReason === 'spot_residual') { this.setState({ stopStep: 1, liveRevoke: true, liveRevokeWhy: 'A small spot remainder could not be swapped back.' }); return; }\n" +
      "        this.later(wait, 2000); }).catch(() => this.later(wait, 3000)); };\n" +
      "    (a.state === 'stopped' || a.state === 'stopping' ? liveEnsure(walletSigner(), current, st) : liveControl(walletSigner(), current, id, st, 'stop')).then(() => accountRefresh()).then(wait)\n" +
      '      .catch((e) => this.closeSheet(() => this.toast(agentErrorText(e), true)));\n' +
      '  }\n' +
      '  demoCancelOrd(o) {\n' +
      '    if (this.demoBusy) return; this.demoBusy = true;\n' +
      "    demoCancel(o).then(() => { this.demoBusy = false; accountRefresh(); this.toast('Cancelled the rest of the order'); })\n" +
      '      .catch((e) => { this.demoBusy = false; accountRefresh(); this.toast(String((e && e.message) || e)); });\n' +
      '  }\n' +
      '  reviewDraft(d) {\n',
  )

  // the account numbers (demo, or a signed-in wallet once read), and the position list
  swap(
    '    return { v: v, h: h };',
    "    accountFollow(s.demo ? demoOwner() : (s.realWallet || null));\n" +
      '    const acct = this.acctOn(s) ? accountView() : null; const acctSnap2 = acct ? accountSnapshot() : null;\n' +
      "    v.posList = acctSnap2 ? acctSnap2.positions.map((p) => pv['a:' + p.symbol] || this.acctPosView(s, p)).concat(v.show.p3 ? [pv.p3] : []) : ['p3', 'p1', 'p2'].filter((k2) => v.show[k2]).map((k2) => pv[k2]);\n" +
      '    if (acct) { v.posCount = v.posList.length; v.noPos = v.posList.length === 0; v.hasPos = v.posList.length > 0; }\n' +
      "    v.posLine = v.posCount + (v.posCount === 1 ? ' position open' : ' positions open');\n" +
      "    v.ordList = acctSnap2 ? acctSnap2.orders.map((o) => this.acctOrdView(s, o)) : v.ordersOn ? [{ icon: ICON.SOL, sym: 'SOL', sideLabel: 'Long 5x', sideCls: 'up', type: 'Limit', part: true, filled: '2.100', total: '3.516 SOL', pct: '59.7', price: '142.20', canCancel: true, cancel: h.cancelOrders }] : [];\n" +
      '    if (acct) {\n' +
      "      const money = (n) => (isFinite(n) ? usd(n) : '--');\n" +
      "      v.total = H(money(acct.total)); v.today = H('--'); v.allTime = H(isFinite(acct.allTime) ? sUsd(acct.allTime) : '--'); v.mPnl = H('--'); v.mPnlCls = '';\n" +
      "      v.todayCls = ''; v.allTimeCls = isFinite(acct.allTime) ? tone(acct.allTime) : '';\n" +
      '      v.sampleActivity = false; v.empty = !acct.registered;\n' +
      '      v.ordersOn = false; v.ordersCount = acct.orders; v.ordersNone = acct.orders === 0;\n' +
      '      if (isFinite(acct.avail)) v.tk.availH = usd(this.avail(s));\n' +
      '      const dp = [acct.wallet, acct.avail, acct.posVal, 0].map((x) => (isFinite(x) ? x : 0)); const dt = dp.reduce((a, b) => a + b, 0) || 1;\n' +
      '      v.alloc = { w0: (dp[0] / dt * 100).toFixed(1), w1: (dp[1] / dt * 100).toFixed(1), w2: (dp[2] / dt * 100).toFixed(1), w3: (dp[3] / dt * 100).toFixed(1),\n' +
      '        v0: H(usd(dp[0])), v1: H(usd(dp[1])), v2: H(usd(dp[2])), v3: H(usd(dp[3])),\n' +
      "        p0: Math.round(dp[0] / dt * 100) + '%', p1: Math.round(dp[1] / dt * 100) + '%', p2: Math.round(dp[2] / dt * 100) + '%', p3: Math.round(dp[3] / dt * 100) + '%' };\n" +
      "    } else if (s.demo) { v.todayCls = ''; v.allTimeCls = ''; v.total = H('--'); v.today = H('--'); v.allTime = H('--'); v.mPnl = H('--'); v.mPnlCls = ''; v.sampleActivity = false; v.empty = false; v.ordersOn = false; v.ordersCount = 0; v.ordersNone = true; }\n" +
      '    v.wl.txShow = !s.demo && !s.realWallet;\n' +
      // a live review shows the plane's quote, never the ticket's local estimates ('--' until it arrives)
      "    if (s.liveQ && !s.demo) { const q = s.liveQ.quote; const t = (q && q.ticket) || {}; const sym = s.liveQ.draft.symbol; const m = (x) => (x != null && /^-?\\d+$/.test(String(x)) ? usd(Number(x) / 1e6) : '--');\n" +
      "      if (s.liveQ.draft.action === 'order') { v.tk.walletCheck = !!(q && q.walletAssertions === true); v.tk.size = q && t.size ? t.size + ' ' + sym : '--'; v.tk.margin = q ? m(q.marginMicro) : '--'; v.tk.notional = q ? m(q.notionalMicro) : '--'; v.tk.entry = q && (q.fillPrice || t.price) ? String(q.fillPrice || t.price) : '--'; v.tk.liq = q && q.liquidationPrice ? String(q.liquidationPrice) : '--'; { const e = Number(v.tk.entry), l = Number(v.tk.liq); v.tk.gap = e > 0 && l > 0 ? ((l - e) / e * 100).toFixed(1) + '%' : '--'; } v.tk.fees = q ? m(q.feeMicro) : '--'; v.tk.gain = '--'; v.tk.loss = '--'; }\n" +
      "      else { v.cl.walletCheck = !!(q && q.walletAssertions === true); v.cl.exit = q && q.fillPrice ? String(q.fillPrice) : '--'; v.cl.fees = q ? m(q.feeMicro) : '--'; v.cl.get = '--'; } }\n" +
      // an account agent's dashboard: controls in demo only (a wallet's agent is controlled on the web, signed in Solflare)
      // (Phase B on: a wallet's own agent of a Phase B strategy gets the controls, signed in the wallet, revision 4)
    "    { const selA = s.pubRun ? null : s.agents.find((a) => a.id === s.agentSel); if (selA && selA.src) { v.ag.own = s.demo ? selA.src.demoOpen !== false : this.liveCtlOk(s, selA.src); v.ag.ro = false; v.ag.liqNote = ''; }\n" +
      // revision 5 (B5.2): Sign the swap stays on the agent page while the agent waits for it
      "      const wk = selA && selA.src && !s.demo && v.ag.own ? this.liveSwapAsk(selA) : null; if (wk) { v.ag.pauseLabel = wk === 'swap_out' ? 'Sign the swap back' : 'Sign the swap'; v.ag.pauseIcon = 'i-wallet'; } }\n" +
      // the approve sheet of a live hire: the plane's numbers, and Approve disabled until they arrive
      "    if (v.perm) { const L = s.liveH; const r = L && L.review; const liveP = s.sheet === 'perm' && !s.demo && !!s.realWallet && phaseBStrategy(s.strat); const left = r ? Math.ceil((r.expiresAt - Date.now()) / 1000) : 0;\n" +
      "      v.perm.live = liveP; v.perm.wait = liveP && !r; v.perm.dep = r ? usd(Number(r.depositMicro) / 1e6) : '--'; v.perm.key = r ? shortAddress(r.agentKey) : '--';\n" +
      "      v.perm.valid = !r ? ((L && L.note) || 'Checking with 4lpha') : left > 0 ? 'Valid ' + left + ' s' : 'Expired. Tap Approve for a new one';\n" +
      // revision 5 (B5.2): a live Arbitrage or Smart Switch also asks for swaps, so it is not the one start transaction
      "      v.perm.intro = (liveP && s.strat === 'neutral-carry' ? 'You sign the start now and a swap into spot right after it; when it stops, a swap back. ' : liveP && s.strat === 'regime' ? 'You sign the start now. When it moves into Arbitrage, you sign a swap into spot, and a swap back when it leaves. ' : 'This is the one start transaction. ') + 'Here is what the agent can and cannot do.'; }\n" +
      // the stop sheet's button and note: Revoke when the plane refused the withdrawal (revision 4, B.6)
      "    v.stopBtn = s.liveRevoke && !s.demo ? 'Revoke in wallet' : 'Withdraw in wallet';\n" +
      "    v.stopNote = s.liveRevoke && !s.demo ? (s.liveRevokeWhy ? s.liveRevokeWhy + ' ' : '') + 'Revoke returns the trading permission to your wallet. What the agent held stays in your Phoenix account.' : 'Signing the withdrawal also revokes the agent key. It cannot trade after this.';\n" +
      // revision 5 (B5.2): what the live stop sheet's second step and the wallet sheet say (never the design's withdrawal text for a revoke or a swap)
      "    { const liveW = !s.demo && !!s.realWallet; const eqOk = /\\d/.test(String(v.ag && v.ag.eq)); const about = eqOk ? 'about ' + v.ag.eq : 'your USDC';\n" +
      "      v.stopT2 = liveW && s.liveRevoke ? 'Revoke the agent in your wallet' : 'Sign the withdrawal in your wallet';\n" +
      "      v.stopS2 = !liveW ? 'You receive ' + v.ag.eq + ' USDC' : s.liveRevoke ? 'What the agent held stays in your Phoenix account.' : 'You receive ' + about;\n" +
      "      if (liveW && s.walletFor === 'stop') { v.wl.what = s.liveRevoked ? 'Revoke the agent key' : 'Withdraw ' + (s.liveWAmt || 'your USDC') + ' and revoke the agent key'; if (!s.liveRevoked) v.wl.okSub = 'Withdrawn to your wallet. The trading permission is back with your wallet.'; }\n" +
      "      if (liveW && s.walletFor === 'swap') { const sr = s.liveS && s.liveS.review; v.wl.what = sr ? 'Swap ' + sr.give + ' for at least ' + sr.getAtLeast : 'Sign the swap'; }\n" +
      "      if (liveW && s.walletFor === 'deploy' && s.liveAfterHire) v.wl.okSub = 'Arbitrage is hired. Next, sign the swap into spot so it can open its short. Only your wallet can withdraw.'; }\n" +
    "    if (!s.demo && s.walletFor === 'stop' && s.liveRevoked) { v.wl.okTitle = 'Revoked'; v.wl.okSub = 'The agent can no longer trade. Your USDC stays in your Phoenix account; withdraw it from Assets.'; }\n" +
      // B2: the swap sheet (spec B.9)
      "    { const W = s.liveS; const r = W && W.review; const back = !!W && W.kind === 'swap_out'; const left = r ? Math.ceil((r.expiresAt - Date.now()) / 1000) : 0;\n" +
      "      v.sw = { title: back ? 'Sign the swap back' : 'Sign the swap', btn: back ? 'Sign the swap back' : 'Sign the swap',\n" +
      "        sub: back ? 'The agent is stopping. Your wallet swaps the spot it bought back to USDC inside your Phoenix account; the agent then closes its short.' : 'Your wallet swaps USDC into spot inside your Phoenix account; the agent then opens a short of the same size. The swap stays in your account.',\n" +
      "        give: r ? r.give : '--', get: r ? r.getAtLeast : '--', wait: !r, valid: !r ? ((W && W.note) || 'Waiting for the agent') : left > 0 ? 'Valid ' + left + ' s' : 'Expired. Tap Sign for a new one' }; }\n" +
      "    if (!s.demo && s.walletFor === 'swap') { v.wl.okTitle = 'Swap signed'; v.wl.okSub = s.liveSwapText || ''; }\n" +
      '    h.swapSign = () => this.liveSwapWrite();\n' +
      "    if (s.demo && s.walletFor === 'order' && s.demoRest) v.wl.okSub = 'Rests as a limit order at $' + s.demoRest + ' until it fills or you cancel it.';\n" +
      "    if (s.demo && s.walletFor === 'stop' && s.demoRevoked) { v.wl.okTitle = 'Revoked'; v.wl.okSub = 'This agent\\'s demo account moved to your main demo account. The agent can no longer trade.'; }\n" +
      "    if (s.demo && s.walletFor === 'close' && s.demoClosed) v.wl.okSub = 'Closed ' + s.demoClosed.size + ' at $' + s.demoClosed.mark;\n" +
      "    if (String(s.closeKey).indexOf('a:') === 0) { v.cl.get = '--'; v.cl.fees = '--'; }\n" +
      "    if (s.demo) { const o = demoOwner() || ''; const sh = o.length > 8 ? o.slice(0, 4) + '\\u2026' + o.slice(-4) : o; v.me = { name: sh, ini: 'D', addr: sh, seeker: false, sgtLine: '' }; v.wl.name = '4lpha Demo Wallet'; }\n" +
      '    return { v: v, h: h };',
  )
  // Fable audit 2026-12-11: the hire page shows what the plane says (Arbitrage entry rule and 7-day funding, Smart
  // Switch regime, ADX and mode, from drafts/validate in Demo Mode) and Phoenix's own funding history for 3d, 7d and 30d,
  // instead of the prototype's fixed ADX and multiples of the current rate; "--" until a figure is read. An Arbitrage
  // whose entry rule does not hold cannot be hired (the web's carryBlock).
  swap(
    "let err = '';\n    if (!s.demo && amt > AGENT_MAX)",
    "const pe = this.deployEstimate(s); const carryOut = s.strat === 'neutral-carry' && !!pe && pe.rule === 'stay_out';\n    let err = '';\n    if (!s.demo && amt > AGENT_MAX)",
  )
  swap(
    "else if (amt > 0 && amt < AGENT_MIN) err = 'Agents need at least ' + AGENT_MIN + ' USDC.';",
    "else if (amt > 0 && amt < AGENT_MIN) err = 'Agents need at least ' + AGENT_MIN + ' USDC.';\n    if (!err && carryOut) err = 'Funding is below the entry rule. Hiring opens when it rises.';",
  )
  swap('|| !!lockA || stratBad, markT:', '|| !!lockA || stratBad || carryOut, markT:')
  // a signed-in wallet's Available is the account's, or -- until it is read (never the design's sample 1,000)
  swap('(isFinite(acctA.avail) ? Math.max(0, this.avail(s)) : 0) : wallet + avail;', '(isFinite(acctA.avail) ? Math.max(0, this.avail(s)) : 0) : s.realWallet && !s.demo ? NaN : wallet + avail;')
  swap("avail: guestD ? '--' : fmt(availUsd, 2),", "avail: guestD || !isFinite(availUsd) ? '--' : fmt(availUsd, 2),")
  swap(
    'const fundH = dmk.fund; const aprF = fundH * 24 * 365; const f7 = aprF * 0.85;',
    'const fundH = dmk.fund; const aprF = fundH * 24 * 365; const fa3 = fundingAvgApr(s.dmkt, 72), fa30 = fundingAvgApr(s.dmkt, 720);\n    const f7 = pe && pe.apr7d != null ? pe.apr7d : fundingAvgApr(s.dmkt, 168);',
  )
  swap(
    "fund7: pctS(f7, 2) + '/yr', entry: f7 > 0 ? 'Met' : 'Not met', entryCls: f7 > 0 ? 'pos' : 'negt',",
    "fund7: isFinite(f7) ? pctS(f7, 2) + '/yr' : '--', entry: pe && pe.rule ? (pe.rule === 'enter' ? 'Met' : 'Not met') : '--', entryCls: pe && pe.rule ? (pe.rule === 'enter' ? 'pos' : 'negt') : '',",
  )
  swap(
    "const adx = ADX[s.dmkt]; const reg = adx < 20 ? 'range' : adx > 25 ? 'trend' : REG0[s.dmkt];",
    "const pn = pe && pe.regime ? pe : null; const adx = pn && pn.adx != null ? pn.adx : NaN; const reg = pn ? pn.regime : 'unknown';",
  )
  swap(
    "v.mk = { regime: reg === 'range' ? 'Range' : 'Trend',",
    "v.mk = { regime: reg === 'range' ? 'Range' : reg === 'trend' ? 'Trend' : '--',",
  )
  swap(
    "mode: reg === 'range' ? 'Grid' : f7 > 0 ? 'Arbitrage' : 'USDC', modeCls: reg === 'range' ? 'up' : f7 > 0 ? 'sk' : 'mutd',",
    "mode: pn && pn.mode ? ({ grid: 'Grid', carry: 'Arbitrage', flat: 'USDC' })[pn.mode] : '--', modeCls: pn && pn.mode ? ({ grid: 'up', carry: 'sk', flat: 'mutd' })[pn.mode] : 'mutd',",
  )
  swap(
    "pos: Math.max(0, Math.min(100, adx / 50 * 100)).toFixed(1), adx: adx.toFixed(1), f7: pctS(f7, 1), f7Cls: tone(f7), why: 'Confirmed on 3 candles.',",
    "pos: isFinite(adx) ? Math.max(0, Math.min(100, adx / 50 * 100)).toFixed(1) : '0.0', adx: isFinite(adx) ? adx.toFixed(1) : '--', f7: isFinite(f7) ? pctS(f7, 1) : '--', f7Cls: tone(f7), why: pn && pn.reason ? pn.reason : '',",
  )
  swap(
    'a3: pctS(aprF * 0.92, 1), a7: pctS(f7, 1), a30: pctS(aprF * 0.8, 1), c3: tone(aprF), c7: tone(f7), c30: tone(aprF),',
    "a3: isFinite(fa3) ? pctS(fa3, 1) : '--', a7: isFinite(f7) ? pctS(f7, 1) : '--', a30: isFinite(fa30) ? pctS(fa30, 1) : '--', c3: tone(fa3), c7: tone(f7), c30: tone(fa30),",
  )
  // Fable re-audit 2026-12-11: "Open agent" after a start showed a public run viewed before (pubRun was kept); closing
  // a stop result by its X or the scrim left the ended agent's dashboard open with its controls
  swap("if (f === 'deploy') { this.setState({ stack: ['dashboard'], tab: 'agents' }); this.toast('Agent is live'); }", "if (f === 'deploy') { const ah = this.cur().liveAfterHire; this.setState({ stack: ['dashboard'], tab: 'agents', pubRun: null, liveAfterHire: null }); this.toast(ah ? 'Agent is live. Next: sign the swap in your wallet.' : 'Agent is live'); if (ah) this.later(() => this.liveSwapOpen(ah.agentId, ah.strategyId, 'swap_in', null), 900); }\n      if (f === 'swap') this.liveSwapDone();")
  swap(
    '    this.setState({ sheetClosing: true });\n    this.later(() => { this.setState({ sheet: null, sheetClosing: false }); if (after) after(); }, 220);',
    "    const c0 = this.cur(); const leaveEnded = c0.sheet === 'wallet' && c0.wallet === 'ok' && c0.walletFor === 'stop';\n    this.setState({ sheetClosing: true });\n    this.later(() => { this.setState(leaveEnded ? { sheet: null, sheetClosing: false, stack: [] } : { sheet: null, sheetClosing: false }); if (after) after(); }, 220);",
  )
  // dApp Store review 2026-12-11: a demo Stop that ended in a revoke (the agent's account still held a spot
  // remainder) says where the funds went instead of "Withdrawn"
  swap(
    "if (f === 'stop') { this.setState({ stack: [] }); this.toast('Withdrawn. The agent key is revoked.'); }",
    "if (f === 'stop') { this.setState({ stack: [] }); this.toast(this.cur().demoRevoked ? 'Moved to your main demo account. The agent key is revoked.' : this.cur().liveRevoked && !this.cur().demo ? 'Revoked. Your USDC stays in your Phoenix account.' : 'Withdrawn. The agent key is revoked.'); }",
  )
  return (
    "import { demoBegin, demoCancel, demoClose, demoControl, demoDeploy, demoEstimate, demoExit, demoForget, demoOrder, demoOwner, demoResume, demoSwap, demoWithdraw, DEMO_ENDED_TEXT } from '../../live/demo'\n" +
    "import { accountActivity, accountAgents, accountAvail, accountFollow, accountRefresh, accountSnapshot, accountStamp, accountSubscribe, accountView } from '../../live/account'\n" +
    "import { agentCard, agentRow, DCA_SHAPES, listedAgents } from '../../live/agents'\n" +
    "import { walletSigner } from '../../live/wallet'\n" +
    "import { PHASE_B_STRATEGIES, phaseBStrategy, phaseEnabled, SIGNING_OFF_TEXT } from '../../live/owner/switches'\n" +
    "import { agentErrorText, liveAgentRead, liveAgentsTick, liveControl, liveEnsure, liveHire, liveHireReview, liveMarkStopped, liveSwap, liveSwapReview, liveWithdraw, liveWithdrawOpen, RevokeOffer, SwapNotReady, swapRetriable, swapWanted } from '../../live/ownerAgents'\n" +
    "import { endReview, ensureLiveSession, liveOrder, liveQuote, liveResultText, liveSessionReset, liveSignOut, newReview, verifyLiveOwner } from '../../live/owner'\n" +
    "import { openFunding } from '../../live/funding'\n" +
    "import { openPnlShare, positionCard } from '../../live/share'\n" +
    "import { dropOrderLeverage, leverageText, noteOrderLeverage, positionLeverage } from '../../live/poslev'\n" +
    code
  )
}

// ---------- template ----------

/** Index just past the </sc-if> that closes the <sc-if at `start`. */
function closeOf(html, start) {
  let depth = 0
  let i = start
  for (;;) {
    const open = html.indexOf('<sc-if', i)
    const close = html.indexOf('</sc-if>', i)
    if (close < 0) throw new Error('demo template: unbalanced sc-if')
    if (open >= 0 && open < close) {
      depth++
      i = open + 6
    } else {
      depth--
      i = close + 8
      if (depth === 0) return i
    }
  }
}

export function demoTemplate(input) {
  let html = input
  // Positions: each place shows the placed position (p3), then the two fixture slots (p1, p2). One list replaces the
  // three, with the p1 row's markup for every row.
  const p3Open = '<sc-if value="{{ v.show.p3 }}"'
  const p1Open = '<sc-if value="{{ v.show.p1 }}"'
  const p2Open = '<sc-if value="{{ v.show.p2 }}"'
  const places = html.split(p3Open).length - 1
  if (places !== 3) throw new Error(`demo template: expected 3 position places, found ${places}`)
  for (let n = 0; n < 3; n++) {
    const a = html.indexOf(p3Open)
    const aEnd = closeOf(html, a)
    if (!html.startsWith(p1Open, aEnd)) throw new Error('demo template: p1 slot does not follow p3')
    const bEnd = closeOf(html, aEnd)
    if (!html.startsWith(p2Open, bEnd)) throw new Error('demo template: p2 slot does not follow p1')
    const cEnd = closeOf(html, bEnd)
    const p1 = html.slice(aEnd, bEnd)
    const inner = p1.slice(p1.indexOf('>') + 1, p1.length - '</sc-if>'.length).split('v.p1.').join('pp.')
    html = html.slice(0, a) + '<sc-for list="{{ v.posList }}" as="pp" hint-placeholder-count="2">' + inner + '</sc-for>' + html.slice(cEnd)
  }
  if (html.includes('v.p1.') || html.includes('v.show.p1')) throw new Error('demo template: a position slot is left')
  // Fable audit 2026-12-12: TP/SL on an open position has no route yet, so each row shows Close position alone
  {
    const row = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn btn-s press" style="height:38px;font-size:14px" onClick="{{ pp.tpslOpen }}">TP/SL</button><button class="btn btn-s press" style="height:38px;font-size:14px" onClick="{{ pp.close }}">Close position</button></div>'
    const rows = html.split(row).length - 1
    if (rows < 1) throw new Error('demo template: position TP/SL row not found')
    html = html.split(row).join('<button class="btn btn-s press" style="height:38px;font-size:14px" onClick="{{ pp.close }}">Close position</button>')
  }
  // Share PnL card on account positions: the web's share button (its upload-arrow icon and label) at the row's top right.
  const posHead = '<span class="badge {{ pp.sideCls }}">{{ pp.sideLabel }}</span><span class="t12 mut">Cross</span></div>'
  const heads = html.split(posHead).length - 1
  if (heads !== 2) throw new Error(`demo template: expected 2 full position rows (Trade, Assets positions), found ${heads}`)
  html = html
    .split(posHead)
    .join(
      '<span class="badge {{ pp.sideCls }}">{{ pp.sideLabel }}</span><span class="t12 mut">Cross</span><span style="flex:1"></span>' +
        '<sc-if value="{{ pp.canShare }}" hint-placeholder-val="{{ false }}"><button class="btn btn-s press" style="height:32px;width:32px;padding:0" aria-label="{{ pp.shareLabel }}" onClick="{{ pp.share }}">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"></path></svg>' +
        '</button></sc-if></div>',
    )
  // Orders: the one static order card becomes a list of the account's resting orders (the fixture card outside an
  // account), each row with its own fields and cancel.
  const ordOpen = '<sc-if value="{{ v.ordersOn }}" hint-placeholder-val="{{ true }}">'
  if (html.split(ordOpen).length - 1 !== 1) throw new Error('demo template: order card not found once')
  {
    const a = html.indexOf(ordOpen)
    const end = closeOf(html, a)
    let card = html.slice(a + ordOpen.length, end - '</sc-if>'.length)
    const sub = (from, to) => {
      if (card.split(from).length - 1 !== 1) throw new Error('demo template: order card anchor not found once: ' + from.slice(0, 50))
      card = card.replace(from, () => to)
    }
    sub('src="/_blob/fa22fd138e490d2489abdd3d230a9b31"', 'src="{{ oo.icon }}"')
    sub('>SOL-PERP<', '>{{ oo.sym }}-PERP<')
    sub('<span class="badge up">Long 5x</span>', '<span class="badge {{ oo.sideCls }}">{{ oo.sideLabel }}</span>')
    sub('<span class="t12 mut">Limit</span>', '<span class="t12 mut">{{ oo.type }}</span>')
    sub('<span class="badge wr-tint wrn">Partly filled</span>', '<sc-if value="{{ oo.part }}" hint-placeholder-val="{{ true }}"><span class="badge wr-tint wrn">Partly filled</span></sc-if>')
    sub('2.100 <span class="t14 mut">of 3.516 SOL</span>', '{{ oo.filled }} <span class="t14 mut">of {{ oo.total }}</span>')
    sub('<div class="num t13 mut">59.7%</div>', '<div class="num t13 mut">{{ oo.pct }}%</div>')
    sub('<i style="width:59.7%;background:#86DC57">', '<i style="width:{{ oo.pct }}%;background:#86DC57">')
    sub('The rest rests as a limit order at $142.20 until it fills or you cancel it.', 'The rest rests as a limit order at ${{ oo.price }} until it fills or you cancel it.')
    const btn = '<button class="btn btn-s press" style="height:40px;font-size:14px" onClick="{{ h.cancelOrders }}">Cancel the rest</button>'
    sub(btn, '<sc-if value="{{ oo.canCancel }}" hint-placeholder-val="{{ true }}">' + btn.replace('{{ h.cancelOrders }}', '{{ oo.cancel }}') + '</sc-if>')
    html = html.slice(0, a) + '<sc-for list="{{ v.ordList }}" as="oo" hint-placeholder-count="1">' + card + '</sc-for>' + html.slice(end)
  }
  // Share PnL card on an account agent's dashboard, beside its PnL line (the web's share button).
  const agPnl = '<div class="num t15 w6 {{ v.ag.pnlCls }}"><span>{{ v.ag.pnl }} · {{ v.ag.pnlPct }}</span></div>'
  if (html.split(agPnl).length - 1 !== 1) throw new Error('demo template: agent PnL line not found once')
  html = html.replace(
    agPnl,
    '<div class="fx ai jb">' +
      agPnl +
      '<sc-if value="{{ v.ag.canShare }}" hint-placeholder-val="{{ false }}"><button class="btn btn-s press" style="height:32px;width:32px;padding:0" aria-label="{{ v.ag.shareLabel }}" onClick="{{ v.ag.share }}">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"></path></svg>' +
      '</button></sc-if></div>',
  )
  // The wallet sheet's "Transaction 8f2a...c41" row is a sample; a demo operation has no transaction on Solana.
  const txRow =
    '<div class="sunk fx jb ai" style="padding:12px 14px"><span class="t14 mut">Transaction</span><span class="fx ai g4 num t12 mut">8f2a…c41<i class="ic i-ext " style="width:14px;height:14px;" aria-hidden="true"></i></span></div>'
  if (html.split(txRow).length - 1 !== 1) throw new Error('demo template: transaction row not found once')
  html = html.replace(txRow, '<sc-if value="{{ v.wl.txShow }}" hint-placeholder-val="{{ true }}">' + txRow + '</sc-if>')
  // The empty account card: a signed-in wallet with Phase A on is offered the Phoenix account setup (the funding sheet
  // opens on it) instead of the design's ticket preview.
  const emptyCard =
    '<div class="t13 mut" style="max-width:280px">Browse markets and preview an order ticket now. Deposit USDC when you want to trade.</div><button class="btn btn-s press" style="height:40px;font-size:14px;width:200px;margin-top:4px" onClick="{{ h.tab_trade }}">Preview a ticket</button>'
  // Revision 3.2 (docs/specs/mobile-owner-signing.md): the web's wallet-check fee row on the order and close reviews,
  // shown when the plane's quote allows wallet checks; the screen reports it as shown to the owner flow.
  const checkRow = (cond) =>
    '<sc-if value="{{ ' + cond + ' }}" hint-placeholder-val="{{ false }}"><div class="kv"><span>Solflare safety check</span><span class="num w5 ">up to +0.000002 SOL</span></div></sc-if>'
  for (const [fees, cond] of [
    ['<div class="kv"><span>Fees</span><span class="num w5 ">{{ v.tk.fees }}</span></div>', 'v.tk.walletCheck'],
    ['<div class="kv"><span>Fees</span><span class="num w5 ">{{ v.cl.fees }}</span></div>', 'v.cl.walletCheck'],
  ]) {
    if (html.split(fees).length - 1 !== 1) throw new Error('demo template: a review fees row not found once')
    html = html.replace(fees, fees + checkRow(cond))
  }
  // Phase B (revision 4): the approve sheet of a live hire shows the plane's numbers (From your wallet, Agent key, how long
  // the review stays valid) and Approve in wallet stays disabled until they arrive.
  {
    const amountRow = '<div class="kv"><span>Amount</span><span class="num w5 ">{{ v.perm.amount }}</span></div></div>'
    if (html.split(amountRow).length - 1 !== 1) throw new Error('demo template: approve sheet amount row not found once')
    html = html.replace(
      amountRow,
      '<div class="kv"><span>Amount</span><span class="num w5 ">{{ v.perm.amount }}</span></div>' +
        '<sc-if value="{{ v.perm.live }}" hint-placeholder-val="{{ false }}"><div class="kv"><span>From your wallet</span><span class="num w5 ">{{ v.perm.dep }}</span></div>' +
        '<div class="kv"><span>Agent key</span><span class="num w5 ">{{ v.perm.key }}</span></div>' +
        '<div class="kv"><span>Review</span><span class="num w5 ">{{ v.perm.valid }}</span></div></sc-if></div>',
    )
    const approveBtn = '<button class="btn btn-p press" onClick="{{ h.approve }}">'
    if (html.split(approveBtn).length - 1 !== 1) throw new Error('demo template: approve button not found once')
    html = html.replace(approveBtn, '<button class="btn btn-p press" disabled="{{ v.perm.wait }}" onClick="{{ h.approve }}">')
    // B2 (spec B.9): the swap sheet, after the approve sheet and in its style: what the owner gives and receives at least
    // (the checked transaction), how long the review stays valid, and Sign the swap (disabled until the review arrives)
    const permEnd = 'Approve in wallet</button></div></sc-if>'
    if (html.split(permEnd).length - 1 !== 1) throw new Error('demo template: approve sheet end not found once')
    html = html.replace(
      permEnd,
      permEnd +
        '<sc-if value="{{ v.sh.swap }}" hint-placeholder-val="{{ false }}"><div class="fx col rise" style="gap:14px"><div class="fx jb ai"><div class="t20 w6">{{ v.sw.title }}</div>' +
        '<button class="ib" aria-label="Close" onClick="{{ h.closeSheet }}" style="margin-right:-10px"><i class="ic i-close " style="width:22px;height:22px;" aria-hidden="true"></i></button></div>' +
        '<div class="t14 mut">{{ v.sw.sub }}</div><div class="sunk fx col g8" style="padding:12px 14px">' +
        '<div class="kv"><span>You give</span><span class="num w5 ">{{ v.sw.give }}</span></div>' +
        '<div class="kv"><span>You receive at least</span><span class="num w5 ">{{ v.sw.get }}</span></div>' +
        '<div class="kv"><span>Review</span><span class="num w5 ">{{ v.sw.valid }}</span></div></div>' +
        '<div class="t13 mut tc">Nothing is sent until you sign in your wallet.</div>' +
        '<button class="btn btn-p press" disabled="{{ v.sw.wait }}" onClick="{{ h.swapSign }}"><i class="ic i-wallet " style="width:18px;height:18px;" aria-hidden="true"></i>{{ v.sw.btn }}</button></div></sc-if>',
    )
    // the stop sheet's button and note follow the step (Withdraw, or Revoke when the plane refused the withdrawal)
    const stopBtn = '<i class="ic i-wallet " style="width:18px;height:18px;" aria-hidden="true"></i>Withdraw in wallet</button>'
    const stopNote = '<div class="t13 mut">Signing the withdrawal also revokes the agent key. It cannot trade after this.</div>'
    for (const x of [stopBtn, stopNote]) if (html.split(x).length - 1 !== 1) throw new Error('demo template: stop sheet anchor not found once: ' + x.slice(0, 50))
    html = html
      .replace(stopBtn, '<i class="ic i-wallet " style="width:18px;height:18px;" aria-hidden="true"></i>{{ v.stopBtn }}</button>')
      .replace(stopNote, '<div class="t13 mut">{{ v.stopNote }}</div>')
  }
  // revision 5 (B5.2): the approve sheet's intro and the stop sheet's second step come from the view
  for (const [from, to] of [
    ['<div class="t14 mut">This is the one start transaction. Here is what the agent can and cannot do.</div>', '<div class="t14 mut">{{ v.perm.intro }}</div>'],
    ['<div class="t15 w6">Sign the withdrawal in your wallet</div><div class="t13 mut" style="margin-top:2px"><span>You receive {{ v.ag.eq }} USDC</span></div>', '<div class="t15 w6">{{ v.stopT2 }}</div><div class="t13 mut" style="margin-top:2px"><span>{{ v.stopS2 }}</span></div>'],
  ]) {
    if (html.split(from).length - 1 !== 1) throw new Error('demo template: anchor not found once: ' + from.slice(0, 60))
    html = html.replace(from, to)
  }
  if (html.split(emptyCard).length - 1 !== 1) throw new Error('demo template: empty account card not found once')
  html = html.replace(
    emptyCard,
    '<div class="t13 mut" style="max-width:280px">{{ v.emptyText }}</div><button class="btn btn-s press" style="height:40px;font-size:14px;width:200px;margin-top:4px" onClick="{{ h.emptyAction }}">{{ v.emptyCta }}</button>',
  )
  return html
}
