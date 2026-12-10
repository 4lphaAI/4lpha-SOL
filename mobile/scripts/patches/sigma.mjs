// Sigma chat patches for the compiled prototype, called by scripts/compile-design.mjs.
// Owned by the Sigma chat work (see .agents/HANDOFF.md); compile-design.mjs only calls these hooks.
//
// sigmaLogic(code, { swap, range, once }) gets Main's logic source after the market patches and
// returns it patched. swap(from, to) and range(start, end, to) throw unless their anchor occurs
// exactly once, so a changed design fails the compile instead of shipping fixtures.
// The runtime side is src/live/sigma.ts: the copilot call, the server-sent events and the card fields.
//
// sigmaTemplate(html) gets Main.dc.html before it is parsed (for {{ }} holes on fixed text).
//
// SIGMA_ADAPTATIONS rows are appended to src/proto/generated/ADAPTATIONS.md: [change, why].

export const SIGMA_ADAPTATIONS = [
  ['Sigma chat (Chat tab and mini chat) sends each message to the web copilot, POST /api/copilot/turn, and shows its streamed reply', 'The prototype answered from a local regex with fixture numbers'],
  ['The order draft card shows the server-computed size, entry, liquidation, notional, fee and loss at stop, and the server readings as "How I read it"', 'Ruling 11: code and the server build every number; the card computed its own estimates'],
  ['"How I read it": the quoted word stays on one line, and a reading without one shows no empty chip', 'The server readings are longer than the design sample'],
  ['Review order pre-fills the ticket with the server draft (stop and take profit as prices); nothing is placed from chat', 'Ruling 11'],
  ['The ask card appears when the server finds only the side or the size missing; a pick resends the user sentence with the picked words', 'The server parses every number from the user text'],
  ['The setup card shows the server pick and its alternatives; Use this setup applies the matching saved setup', 'The card read fixture backtests'],
  ['Replies with no design card (questions, strategy, agent, signal and history cards, next steps, other blocks, disclaimers, errors) show as text bubbles in the server words', 'No copy is invented'],
  ['New chat starts a new copilot session; its header button shows a plus instead of refresh', 'Each guest session has its own turns; the web uses a plus for New chat'],
  ['Chats are saved on the phone (MMKV, the web\'s key, shape and limits: 30 chats of 200 items) and the newest comes back after a reload or a restart', 'The prototype lost the chat on every reload'],
  ['The chat home lists saved chats under "Sessions", newest first: tap to reopen, the close button deletes ("Delete <title>")', 'The web lists its sessions the same way'],
  ['A message that looks like a seed phrase, private key or API key is cleaned before it is shown or sent, with the web chat\'s warning; nothing is sent when only the secret was typed', 'CLAUDE.md hard rule (the web checks in the browser too)'],
  ['A reply that names one of the options of an open Sigma question (or any reply when it takes free text) answers it through /api/copilot/answer', 'An answer spends a guest turn only when it closes the last open question'],
]

export function sigmaLogic(input) {
  // The compiler's swap() edits its own copy of the code, and this function's return value replaces that
  // copy, so the patches below use a local swap with the same exactly-once rule.
  let code = input
  const swap = (from, to) => {
    const n = code.split(from).length - 1
    if (n !== 1) throw new Error(`sigma patch anchor found ${n} times: ${from.slice(0, 70)}`)
    code = code.replace(from, () => to)
  }

  // send(): the secret check first (a seed phrase or key is removed, never sent, and the warning shows),
  // then the copilot instead of the local parse(), streamed into the thread
  swap(
    "    this.setState({ thread: s.thread.concat([{ kind: 'me', text: tx }]), typing: true, chatText: '', chatMode: null });\n" +
      "    this.later(() => { const c = this.cur(); this.setState({ thread: c.thread.concat([this.parse(tx)]), typing: false }); }, 1000);",
    "    const sc = sigmaScrub(tx); const base = s.thread.concat([{ kind: 'me', text: sc.text }], sc.found ? [{ kind: 'text', text: SIGMA_SECRET_WARNING }] : []);\n" +
      "    if (!sc.sendable) { this.setState({ thread: base, chatText: '', chatMode: null }); sigmaRecord(base); return; }\n" +
      "    this.setState({ thread: base, typing: true, chatText: '', chatMode: null }); sigmaRecord(base); if (this.sigmaStop) this.sigmaStop();\n" +
      "    this.sigmaStop = sigmaTurn(sc.text, { surface: s.mini ? 'panel' : 'full', market: s.sym, markets: Object.keys(MK) }, (items, end) => { const th = base.concat(items); this.setState(end ? { thread: th, typing: false } : { thread: th }); if (end) sigmaRecord(th); });",
  )
  // saved chats: the newest comes back on mount (reload, restart); the list on the chat home reopens or deletes one
  swap('componentDidMount() {', 'componentDidMount() { this.sigmaRestore();')
  swap(
    "v.status = s.typing ? 'Working' : 'Online'; v.hasThread = s.thread.length > 0;",
    "v.status = s.typing ? 'Working' : 'Online'; v.hasThread = s.thread.length > 0;\n" +
      "    v.sgList = sigmaSessions().map((x) => ({ title: x.title, delLabel: 'Delete ' + x.title, open: () => this.sigmaOpen(x.id), del: () => this.sigmaDelete(x.id) })); v.sgHas = v.sgList.length > 0;",
  )
  // ask card: resend the user's sentence with the picked side or size
  swap(
    "if (d.side && d.margin) this.send(d.side + ' $' + d.margin + ' ' + (d.sym || 'SOL'));",
    "if (d.side && d.margin) this.send(m.src ? sigmaAskText(m, d) : d.side + ' $' + d.margin + ' ' + (d.sym || 'SOL'));",
  )
  // new chat: a new copilot session; a reply still streaming is dropped
  swap(
    'h.newChat = () => this.setState({ thread: [], typing: false, chatMode: null });',
    'h.newChat = () => { if (this.sigmaStop) this.sigmaStop(); sigmaNewChat(); this.setState({ thread: [], typing: false, chatMode: null }); };',
  )
  swap('componentWillUnmount() {', 'componentWillUnmount() { if (this.sigmaStop) this.sigmaStop();')

  // Review order and Use this setup for server cards
  swap(
    '  reviewDraft(d) {\n',
    '  sigmaRestore() {\n' +
      '    if (this.cur().thread.length) return;\n' +
      '    const last = sigmaLastSession(); if (last && last.length) this.setState({ thread: last });\n' +
      '  }\n' +
      '  sigmaOpen(id) {\n' +
      '    if (this.sigmaStop) this.sigmaStop();\n' +
      '    const items = sigmaOpenSession(id); if (items) this.setState({ thread: items, typing: false, chatMode: null });\n' +
      '  }\n' +
      '  sigmaDelete(id) {\n' +
      '    sigmaDeleteSession(id); this.setState({ sgv: Date.now() });\n' +
      '  }\n' +
      '  sigmaReview(order) {\n' +
      '    const t = sigmaTicket(order, MK); if (!t) return;\n' +
      "    this.leaveChat(() => { this.setState(Object.assign({ tab: 'trade', stack: [], ttab: 'positions' }, t)); this.toast('Draft added to the order ticket'); });\n" +
      '  }\n' +
      '  sigmaUseSetup(srv, cand) {\n' +
      '    const rows = (SETUPS[srv.strategy] && SETUPS[srv.strategy][srv.market]) || [];\n' +
      "    const title = String(cand.title).replace(/^(Long|Short) \\u00b7 /, '');\n" +
      '    const r = rows.find((x) => x.title === title && x.lev === cand.leverage && (!cand.side || x.side === cand.side));\n' +
      "    if (r) this.useSetup(srv.strategy, srv.market, r); else this.leaveChat(() => this.setState({ tab: 'agents', stack: [] }));\n" +
      '  }\n' +
      '  reviewDraft(d) {\n',
  )

  // thread cards: server drafts and setups (the prototype's own fixtures keep their old path)
  swap(
    "if (m.kind === 'draft') {",
    "if (m.kind === 'draft' && m.srv) { Object.assign(o, m.srv); o.review = this.guard(() => this.sigmaReview(m.order), 'order'); }\n      else if (m.kind === 'draft') {",
  )
  swap(
    "if (m.kind === 'setup') {",
    "if (m.kind === 'setup' && m.srv) {\n" +
      '        Object.assign(o, sigmaSetupView(m)); const cand = sigmaSetupPick(m);\n' +
      "        o.use = this.guard(() => this.sigmaUseSetup(m.srv, cand), 'hire');\n" +
      '        o.alts = o.alts.map((x) => Object.assign({}, x, { pick: () => { const c = this.cur(); const th = c.thread.slice(); th[i] = Object.assign({}, th[i], { sel: x.j }); this.setState({ thread: th }); sigmaRecord(th); } }));\n' +
      "      } else if (m.kind === 'setup') {",
  )
  return (
    "import { sigmaTurn, sigmaNewChat, sigmaAskText, sigmaTicket, sigmaSetupView, sigmaSetupPick, sigmaScrub, SIGMA_SECRET_WARNING, sigmaRecord, sigmaSessions, sigmaOpenSession, sigmaLastSession, sigmaDeleteSession } from '../../live/sigma'\n" +
    code
  )
}

export function sigmaTemplate(html) {
  // "How I read it": the server's words can be long, so the quoted word keeps one line and a reading
  // without a quoted word shows no empty chip.
  const chip = '<span class="num w5" style="background:#2E373F;border-radius:4px;padding:3px 6px">{{ r.w }}</span>'
  // The draft card appears twice in the template (the Chat tab and the mini chat); both get the change.
  const count = (s) => html.split(s).length - 1
  if (count(chip) !== 2) throw new Error(`sigma template anchor found ${count(chip)} times (expected 2): reading chip`)
  html = html
    .split(chip)
    .join('<sc-if value="{{ r.w }}" hint-placeholder-val="{{ true }}"><span class="num w5 nw" style="background:#2E373F;border-radius:4px;padding:3px 6px;flex-shrink:0">{{ r.w }}</span></sc-if>')

  // The chat header's New chat button (Chat tab and mini chat): a plus, as on the web, instead of refresh.
  const refresh = '<i class="ic i-refresh '
  if (count(refresh) !== 2) throw new Error(`sigma template anchor found ${count(refresh)} times (expected 2): new chat icon`)
  html = html.split(refresh).join('<i class="ic i-plus ')

  // Saved chats under the chat home's three cards, with the web's wording ("Sessions", "Delete <title>").
  const home =
    '<div class="t13 mut" style="margin-top:2px">Status, positions, stop and withdraw.</div></div><i class="ic i-chevr mut" style="width:16px;height:16px;" aria-hidden="true"></i></button></div>'
  if (count(home) !== 1) throw new Error(`sigma template anchor found ${count(home)} times: chat home cards`)
  return html.replace(
    home,
    home +
      '<sc-if value="{{ v.sgHas }}" hint-placeholder-val="{{ false }}"><div class="fx col g8" style="margin-top:20px"><div class="eb">Sessions</div>' +
      '<sc-for list="{{ v.sgList }}" as="x" hint-placeholder-count="2"><div class="fx ai g8">' +
      '<button class="mode press f1" onClick="{{ x.open }}"><div class="f1"><div class="t15 w6">{{ x.title }}</div></div><i class="ic i-chevr mut" style="width:16px;height:16px;" aria-hidden="true"></i></button>' +
      '<button class="ib" aria-label="{{ x.delLabel }}" onClick="{{ x.del }}" style="width:36px;height:36px"><i class="ic i-close " style="width:18px;height:18px;" aria-hidden="true"></i></button>' +
      '</div></sc-for></div></sc-if>',
  )
}
