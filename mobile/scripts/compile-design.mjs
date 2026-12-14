// Compiles the Claude Design prototype (design/claude-design/*.dc.html and app.css)
// into React Native code under src/proto/generated/. Run: npm run design:compile
//
// The generated files are output: never edit them by hand. Every change the
// phone needs is listed in ADAPTATIONS below or lives in src/proto/runtime/.

import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDocument } from 'htmlparser2'

import { DEMO_ADAPTATIONS, demoLogic, demoTemplate } from './patches/demo.mjs'
import { SIGMA_ADAPTATIONS, sigmaLogic, sigmaTemplate } from './patches/sigma.mjs'
import { RUNS_ADAPTATIONS, runsLogic, runsTemplate } from './patches/runs.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'design', 'claude-design')
const OUT = join(ROOT, 'src', 'proto', 'generated')
const ARTIFACT_VERSION = '1796806538-31ac'

// Changes made on top of the design, each with its reason.
const ADAPTATIONS = [
  ['.app fixed 412x915 frame becomes flex:1', 'the phone screen sets the size; safe-area insets are added around it'],
  ['em dash U+2014 in logic strings (literal or escaped) becomes --', 'repo writing rule: no em dash in UI copy; the web shows -- for missing values'],
  ['Solflare logo gets its brand fills', 'the uploaded SVG lost its <style> block and renders as a black square'],
  ['pointer handlers on the pet launcher are replaced by a native drag', 'DOM pointer capture does not exist in React Native'],
  ['the "Simulate: Declined / No answer" chips on the wallet sheet are dropped', 'a design-tool control for previewing states; the real wallet answers instead'],
  ['Market and Limit labels are centered in their buttons', 'operator request 2026-12-09'],
  ['the Agents footnote "Backtests replay 2026 prices..." is dropped', 'operator request 2026-12-09; each card keeps its Backtest label'],
  ['the Trade slippage default is 1.00 % instead of 0.50 %', 'operator request 2026-12-09'],
  ['the Seeker wallet row shows the Seeker logo instead of the letter S', 'operator request 2026-12-09; logo picked by the operator, from the Solana Mobile press kit (SKR Token Logo, S_Token_Square_White.svg)'],
  ['every SOL, BTC, ETH and HYPE icon carries the Phoenix mark at its lower right', 'operator request 2026-12-09, as on the web app; drawn by the runtime (Img), not the compiler'],
  ['market numbers come from the web app\'s public market routes: Phoenix mark, 24h change, volume, open interest, funding, max leverage, 24h high and low, performance, order book and funding history, CoinGecko spot; the next funding countdown runs to the top of the hour', 'operator request 2026-12-09 (live data first); src/live/market.ts; a missing value shows --, never a fixture'],
  ['the detail charts (price, basis, funding) are drawn from live data', 'charts may differ from the design; src/live/charts.tsx keeps its geometry and colours; the price chart names the CoinGecko pool and the time of its last observation (CLAUDE.md: show source, pool and data time)'],
  ['the basis averages, the widest basis and the age in "Data as of" and "Showing prices from" are computed', 'they were fixed numbers in the design; with no prices yet the error card drops its "Showing prices" line'],
  ['the push preview after creating an alert is not shown', 'its numbers were fixtures; it comes back when alerts are real'],
  ['Alerts are removed: no Set alert buttons on the market page, no basis alert card, no Alerts row on Account, no alert suggestion or alert card in Sigma', 'operator request 2026-12-10 (the feature was not real yet and added clutter)'],
  ['the Demo banner has an Exit demo button (the Account switch\'s action) and shorter copy', 'operator request 2026-12-10'],
  ['a sheet closes with a swipe down on its handle; the Sigma panel grows to full screen with a swipe up on its handle or header and gets smaller or closes with a swipe down; the Sigma launcher settles on the nearest side after a drag and keeps its place across tabs', 'operator request 2026-12-10 (drag to minimize)'],
  ['numbers are formatted by src/live/format.ts instead of toLocaleString, and the design\'s 1.6 s simulated-price tick is removed', 'smoothness (operator request 2026-12-10): toLocaleString goes through Java on Android and took most of each screen refresh; the text is the same'],
  ['new market data waits while a page, sheet, tab or the Sigma panel opens or closes, and while a list scrolls or a panel is dragged (src/live/hold.ts)', 'smoothness (operator request 2026-12-10): each refresh re-renders the app on the JS thread'],
  ['the Trade margin slider and the leverage slider can be dragged: an invisible range input over each track (margin snaps to the 0, 25, 50, 75 and 100 % marks within 2 points)', 'operator request 2026-12-10; the design only had taps on the marks'],
  ['in Demo Mode the agent forms have no 20 USDC maximum: Max shows the demo USDC available and the slider spans it; the 10 USDC minimum stays; mainnet keeps 10 to 20 USDC', 'operator request 2026-12-10, as the web\'s demo plane (no AGENT_MAX_USDC)'],
  ['the Android Back key closes the open sheet or Sigma panel, then goes back a page, then to Markets; at the root a second press within 2 s leaves the app', 'operator request 2026-12-10; the design has no hardware Back'],
  ['the price chart is a candle chart with volume, high and low marks and the last price on the axis; CoinGecko spot stays as a dashed line', 'operator request 2026-12-09 (exchange-style chart, no indicators)'],
  ['marketplace cards: Running is the plane\'s public count of running agents for that strategy and market', 'operator request 2026-12-09; GET /api/agent/plane/marketplace/running every 15 s on the Agents tab (the web sums all markets per strategy)'],
  ['marketplace backtests are checked against the web\'s catalog at compile time', 'web/fixtures/marketplace-ranked.json, the file sol.4lpha.tech bundles; the compile fails if a setup is missing there'],
  ['marketplace All shows only setups with a positive backtest, at most 10, the best of each of the four agents first; the agent tabs show only positive setups', 'operator request 2026-12-09'],
  ['the Running tab shows the plane\'s public running agents as run cards (PnL, Investment, Run time, Status, Copy) and a tap opens the agent dashboard read only (no Revoke, Pause or Stop; Copy strategy instead)', 'operator request 2026-12-09, as the web\'s Running tab and run view; GET /api/agent/plane/agents/:id and /activity'],
  ['the Account page names Phoenix as the source of mark, candles, funding and orders and CoinGecko as the spot source, and shows the version from app.json', 'the design said candles came from CoinGecko (they are Phoenix mark candles) and showed a sample version 0.2.0'],
  ['Trade and the Markets list offer the top 20 Phoenix markets (agent markets first) with their Phoenix logos; the market picker lists them in a scroll box', 'operator request 2026-12-09 (the web offers 50); agents keep SOL, BTC, ETH and HYPE'],
  ['the deploy page\'s Available and its 25/50/100 % buttons use the account\'s free USDC plus its wallet\'s USDC instead of the prototype\'s 1,000 USDC wallet', 'dApp Store review 2026-12-11: Demo Mode showed 2,000 USDC available on a 1,000 USDC demo account'],
  ['the Markets tab shows its data sources (Data by CoinGecko, Market & funding Phoenix) under the PnL and Agents panels instead of after the last market', 'operator request 2026-12-11'],
  ['the Account page lists Terms of use and Privacy policy above App version; each opens its page on sol.4lpha.tech', 'operator 2026-12-11: the dApp Store Developer Agreement (section 2.1) asks for both inside the app'],
  ['Grid\'s hire page (Ask AI setup and its alternatives) shows Win rate, Median 30d and Worst 30d of the 30-day windows instead of Backtest APR and Net over 330 days', 'Fable re-audit 2026-12-11: CLAUDE.md Honest numbers (Grid shows a distribution, never a single backtest return), as the marketplace Grid cards since 2026-12-09'],
  ['the Demo mode and alert switches lay out as flex boxes; Assets Today and All time take their tone from their sign; error toasts show the warning icon; position cards label the margin ratio as an estimate', 'Fable audit 2026-12-11: the switch knob sat below its track, a loss showed in green, an error showed a green check, and the ratio uses Phoenix\'s first tier'],
  ['toasts span the screen inside 16 px margins, wrap their text, and stay up 2.5 to 7 seconds by length instead of a one-line pill from the center for 2 seconds', 'dApp Store review 2026-12-11: the pill started at the center of the screen and cut its text off'],
  ['the hire page\'s first tab is Presets: the Analyze button, its "AI pick" badge and "AI read" line are dropped, as is the AI pick badge on marketplace cards', 'Fable audit 2026-12-12: Analyze waited 1.6 s and always picked the first setup with fixed text, which reads as an AI result it is not (dApp Store misleading-content rule)'],
  ['toasts that only inform (Demo deposits, signed-out funds) show the info icon', 'Fable audit 2026-12-12: an informational or refused action showed the success tick'],
  ['the Markets PnL card says "1 position open" in the singular', 'Fable audit 2026-12-12'],
  ['the agent page\'s Open orders tab says resting orders are not shown in the app yet; the chat input has no plus icon; activity rows show a signature only when there is one, without a link icon; Sigma threads open at their end and follow new messages; the Arbitrage guide says the agent signed the swap', 'Fable re-audit 2026-12-12'],
  ['generated views take their SVG group from runtime/svg (opacity pushed to the children)', 'react-native-svg 15.16.0 GroupView crashes with Underflow in restore when a group fades from below 1 to 1 and back (the Grid quick guide)'],
  ['Grid cards show Win rate, Median 30d and Worst 10% and a histogram of the 30-day windows instead of Backtest APR, 330D Return, Min. Invest. and the equity line', 'operator request 2026-12-09 and CLAUDE.md Honest numbers (Grid: a distribution, never a single return); labels as on the web\'s Grid backtest tab'],
]

// design text holes for numbers the design wrote as fixed text (Main.dc.html)
const TEMPLATE_PATCHES = [
  // operator 2026-12-10: Alerts are removed (entry points on the market page, Account and Sigma)
  ['<button class="ib" aria-label="Set alert" onClick="{{ h.alertSheet }}"><i class="ic i-alerts " style="width:22px;height:22px;" aria-hidden="true"></i></button>', ''],
  ['<button class="ib" aria-label="Set alert" onClick="{{ h.alertSheet }}" style="background:#262D34;width:52px;height:48px;border-radius:6px"><i class="ic i-alerts " style="width:22px;height:22px;" aria-hidden="true"></i></button>', ''],
  ['<button class="sugg press" onClick="{{ h.sg_7 }}"><span class="f1">Alert me when SOL basis passes 15 bps</span><i class="ic i-chevr mut" style="width:16px;height:16px;" aria-hidden="true"></i></button>', ''],
  // operator 2026-12-10: swipe a sheet down to close it; swipe Sigma's panel up to make it full screen,
  // down to make it smaller or close it
  ['<div class="sh {{ v.shOut }}" role="dialog"', '<div class="sh {{ v.shOut }}" role="dialog" onSwipeDown="{{ h.sheetSwipe }}"'],
  ['<div class="sgp {{ v.miniCls }}" role="dialog"', '<div class="sgp {{ v.miniCls }}" role="dialog" onSwipeDown="{{ h.miniDown }}" onSwipeUp="{{ h.miniUp }}"'],
  // operator 2026-12-10: the Trade margin slider and the leverage slider can be dragged (the design only
  // had taps on their marks); an invisible range input over each track, as on the deploy page
  ['<button class="dia {{ v.dia.d100 }}" aria-label="100 percent of available" onClick="{{ h.pct_100 }}" style="left:100%"><i></i></button></div>', '<button class="dia {{ v.dia.d100 }}" aria-label="100 percent of available" onClick="{{ h.pct_100 }}" style="left:100%"><i></i></button><input type="range" min="0" max="100" step="1" value="{{ v.tk.pctW }}" onChange="{{ h.marginPct }}" aria-label="Margin, share of available" style="position:absolute;left:-8px;top:-4px;width:calc(100% + 16px);height:32px;margin:0;opacity:0"></div>'],
  ['<button class="dia {{ l.on }}" aria-label="{{ l.x }}" onClick="{{ l.pick }}" style="left:{{ l.left }}%"><i></i></button></sc-for></div>', '<button class="dia {{ l.on }}" aria-label="{{ l.x }}" onClick="{{ l.pick }}" style="left:{{ l.left }}%"><i></i></button></sc-for><input type="range" min="1" max="{{ v.tk.max }}" step="1" value="{{ v.levDraft }}" onChange="{{ h.levDrag }}" aria-label="Leverage" style="position:absolute;left:-8px;top:-2px;width:calc(100% + 16px);height:32px;margin:0;opacity:0"></div>'],
  // operator 2026-12-10: in Demo Mode an agent has no 20 USDC ceiling (the slider spans the demo USDC)
  ['aria-label="Investment, share of the 20 USDC agent limit"', 'aria-label="Investment, share of the most an agent can take"', 4],
  // operator 2026-12-10: Demo can be switched off from its banner (same action as the Account switch)
  ['<i class="dot pulse"></i>Demo, virtual USDC. Numbers here are not real results.</div>', '<i class="dot pulse"></i><span>Demo, virtual USDC. Not real results.</span><button class="press fx ai" aria-label="Turn off Demo mode" onClick="{{ h.demoToggle }}" style="height:32px;padding:0 2px 0 6px"><span style="height:22px;padding:0 10px;border-radius:999px;border:1px solid rgba(240,145,58,.55);display:flex;align-items:center;font:600 12px/1 \'Inter\',system-ui,sans-serif;color:#F0913A;white-space:nowrap">Exit demo</span></button></div>'],
  ['Data as of 2 min ago', 'Data as of {{ v.staleAgo }}'],
  ['Showing prices from 2 min ago.', '{{ v.errSub }}'],
  ['>+7.4 bps<', '>{{ v.basis.avg24 }}<'],
  ['>+5.9 bps<', '>{{ v.basis.avg7 }}<'],
  ['>+18.3 bps<', '>{{ v.basis.widest }}<'],
  // marketplace card labels: Grid shows its outcome distribution instead of a single return
  ['Backtest APR</span><span class="num {{ c.aprCls }}"', '{{ c.hl }}</span><span class="num {{ c.aprCls }}"'],
  ['>330D Return</span>', '>{{ c.l1 }}</span>'],
  ['<u>Min. Invest.<br></u></span></font><span>10 USDC<br></span>', '<u>{{ c.l2 }}<br></u></span></font><span class="{{ c.v2Cls }}">{{ c.v2 }}<br></span>'],
  // the same card shows a public running agent on the Running tab (the web's run card), tap to view it
  ['<div class="acard rise">', '<div class="acard rise" onClick="{{ c.open }}">'],
  ['>Running</span><span class="num t13 w6">{{ c.running }}', '>{{ c.l3 }}</span><span class="num t13 w6">{{ c.running }}'],
  ['onClick="{{ c.hire }}">Hire</button>', 'onClick="{{ c.hire }}">{{ c.btn }}</button>', 2],
  ['<span class="tag sk">{{ c.lev }}</span>', '<sc-if value="{{ c.lev }}" hint-placeholder-val="{{ true }}"><span class="tag sk">{{ c.lev }}</span></sc-if>'],
  // agent dashboard in read-only mode for someone else's agent
  ['From your Phoenix account', '{{ v.ag.liqNote }}'],
  // Account page: say where the data really comes from (candles are Phoenix's mark candles) and the
  // real app version (app.json) instead of the design's sample
  ['Prices and candles: CoinGecko. Mark, funding, orders: Phoenix.', 'Mark, candles, funding, orders: Phoenix. Spot price: CoinGecko.'],
  ['<span class="num t13 mut">0.2.0</span>', `<span class="num t13 mut">${JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8')).expo.version}</span>`],
  // Fable audit 2026-12-11: Today and All time were always green, a loss included
  [
    '<span class="num pos">{{ v.today }}</span><span class="mut" style="margin-left:12px">All time</span> <span class="num pos">{{ v.allTime }}</span>',
    '<span class="num {{ v.todayCls }}">{{ v.today }}</span><span class="mut" style="margin-left:12px">All time</span> <span class="num {{ v.allTimeCls }}">{{ v.allTime }}</span>',
  ],
  // Fable re-audit 2026-12-11: Grid's hire page led with one backtest return; it leads with the win rate, as the cards do
  [
    '<span class="t11 mut dotl" style="align-self:flex-start">Backtest APR</span><span class="num {{ v.ai.aprCls }}"',
    '<span class="t11 mut dotl" style="align-self:flex-start">{{ v.ai.hl }}</span><span class="num {{ v.ai.aprCls }}"',
  ],
  [
    'Backtest APR <span class="num w6 {{ x.aprCls }}">{{ x.apr }}</span></span><span class="t12 mut"><span>{{ x.rl }} </span>',
    '{{ x.hl }} <span class="num w6 {{ x.aprCls }}">{{ x.apr }}</span></span><span class="t12 mut"><span>{{ x.rl }} </span>',
  ],
  // Fable audit 2026-12-11: an error toast showed the green check
  [
    '<div class="toast2"><i class="ic i-ok pos" style="width:18px;height:18px;" aria-hidden="true"></i>{{ v.toast }}</div>',
    '<div class="toast2"><i class="ic {{ v.toastIco }}" style="width:18px;height:18px;" aria-hidden="true"></i>{{ v.toast }}</div>',
  ],
  // operator 2026-12-11: on the Markets tab the data sources (CoinGecko, Phoenix) sit under the PnL and Agents panels,
  // above the list, instead of after its last row
  [
    '<div class="fx ai jb" style="padding:14px 16px 20px"><span class="attr"><img src="/_blob/bae378a0081210a4069503c2c72bef91" alt="" style="width:14px;height:14px;border-radius:50%;flex:none;display:block;">Data by CoinGecko</span><span class="attr">Market &amp; funding<img src="/_blob/7223cdbd3f3c79c9b52253c054578040" alt="Phoenix" style="width:14px;height:14px;border-radius:2px;flex:none;display:block;"></span></div></div><button class="launch"',
    '</div><button class="launch"',
  ],
  [
    '<div class="fx ai t12 mut" style="padding:12px 16px 4px;gap:12px"><span class="f1">Market / Vol</span>',
    '<div class="fx ai jb" style="padding:12px 16px 0"><span class="attr"><img src="/_blob/bae378a0081210a4069503c2c72bef91" alt="" style="width:14px;height:14px;border-radius:50%;flex:none;display:block;">Data by CoinGecko</span><span class="attr">Market &amp; funding<img src="/_blob/7223cdbd3f3c79c9b52253c054578040" alt="Phoenix" style="width:14px;height:14px;border-radius:2px;flex:none;display:block;"></span></div><div class="fx ai t12 mut" style="padding:12px 16px 4px;gap:12px"><span class="f1">Market / Vol</span>',
  ],
  // operator 2026-12-11: the dApp Store Developer Agreement (2.1) asks for the privacy policy and terms inside the app
  [
    '<div class="row press" style="min-height:62px;width:100%;text-align:left"><i class="ic i-info mut" style="width:22px;height:22px;" aria-hidden="true"></i><div class="f1"><div class="t15 w5">App version</div>',
    '<button class="row press" style="min-height:62px;width:100%;text-align:left" onClick="{{ h.openTerms }}"><i class="ic i-check mut" style="width:22px;height:22px;" aria-hidden="true"></i><div class="f1"><div class="t15 w5">Terms of use</div></div><i class="ic i-ext mut" style="width:20px;height:20px;" aria-hidden="true"></i></button>' +
      '<button class="row press" style="min-height:62px;width:100%;text-align:left" onClick="{{ h.openPrivacy }}"><i class="ic i-shield mut" style="width:22px;height:22px;" aria-hidden="true"></i><div class="f1"><div class="t15 w5">Privacy policy</div></div><i class="ic i-ext mut" style="width:20px;height:20px;" aria-hidden="true"></i></button>' +
      '<div class="row press" style="min-height:62px;width:100%;text-align:left"><i class="ic i-info mut" style="width:22px;height:22px;" aria-hidden="true"></i><div class="f1"><div class="t15 w5">App version</div>',
  ],
  // the signed-in wallet's own name and address instead of the design's ken.skr; the Seeker badges and
  // the Seeker Genesis Token line only when that is true (not checked yet for a real wallet)
  ['">K</span><span class="t16 w6">ken.skr</span><span class="badge sk" style="height:20px;font-size:11px;padding:0 7px">Seeker</span>', '">{{ v.me.ini }}</span><span class="t16 w6">{{ v.me.name }}</span><sc-if value="{{ v.me.seeker }}" hint-placeholder-val="{{ true }}"><span class="badge sk" style="height:20px;font-size:11px;padding:0 7px">Seeker</span></sc-if>'],
  ['<span class="eb">Wallet</span><span class="badge sk"><i class="ic i-check " style="width:14px;height:14px;" aria-hidden="true"></i>Seeker</span>', '<span class="eb">Wallet</span><sc-if value="{{ v.me.seeker }}" hint-placeholder-val="{{ true }}"><span class="badge sk"><i class="ic i-check " style="width:14px;height:14px;" aria-hidden="true"></i>Seeker</span></sc-if>'],
  ['<div class="t26 w6" style="letter-spacing:-.01em">ken.skr</div><div class="fx ai g8 num t13 mut" style="margin-top:4px">7xKp…q9Zd', '<div class="t26 w6" style="letter-spacing:-.01em">{{ v.me.name }}</div><div class="fx ai g8 num t13 mut" style="margin-top:4px">{{ v.me.addr }}'],
  // Fable re-audit 2026-12-12: an agent's Open orders tab says what it can show; the chat input's plus icon had no
  // action; activity rows had a link icon that opened nothing; the agent's limit is said the owner-only way
  ['<div class="t13 mut" style="max-width:280px">Arbitrage holds spot and a short. It keeps no resting orders.</div>', '<div class="t13 mut" style="max-width:280px">Resting orders are not shown in the app yet.</div>'],
  ['<i class="ic i-plus mut" style="width:20px;height:20px;" aria-hidden="true"></i><input aria-label="Message Sigma"', '<input aria-label="Message Sigma"', 2],
  ['<span class="fx ai g4 num t12 mut">{{ e.hsh }}<i class="ic i-ext " style="width:14px;height:14px;" aria-hidden="true"></i></span>', '<span class="fx ai g4 num t12 mut">{{ e.hsh }}</span>'],
  ['Hire one and it trades for you. It can never withdraw.', 'Hire one and it trades for you. Only your wallet can withdraw.'],
  // Fable audit 2026-12-12: no AI result where none is computed. The first tab lists the backtested setups (Presets);
  // the Analyze button, its thinking line, the AI pick badges and the AI read line are dropped.
  ['>Ask AI</button>', '>Presets</button>'],
  ['<i class="ic i-sparkle " style="width:16px;height:16px;" aria-hidden="true"></i></span><sc-if value="{{ v.dep.idle }}" hint-placeholder-val="{{ true }}"><span class="t13 mut" style="line-height:1.5">{{ v.dep.intro }}</span></sc-if><sc-if value="{{ v.dep.busy }}" hint-placeholder-val="{{ false }}"><span class="fx ai g8 t13 mut" style="min-height:28px"><span class="dots"><i></i><i></i><i></i></span><span>{{ v.dep.thinking }}</span></span></sc-if></div><button class="btn btn-s press" style="height:48px;font-size:15px" disabled="{{ v.dep.busy }}" onClick="{{ h.analyze }}">{{ v.dep.analyze }}</button>', '<i class="ic i-info " style="width:16px;height:16px;" aria-hidden="true"></i></span><span class="t13 mut" style="line-height:1.5">{{ v.dep.intro }}</span></div>'],
  ['<sc-if value="{{ v.ai.pick }}" hint-placeholder-val="{{ false }}"><span class="tag sk rise" style="height:18px;font-size:10px;padding:0 6px">AI pick</span></sc-if>', ''],
  ['<sc-if value="{{ m.isPick }}" hint-placeholder-val="{{ true }}"><span class="tag sk" style="height:18px;font-size:10px;padding:0 6px">AI pick</span></sc-if>', '', 2],
  ['<sc-if value="{{ v.ai.hasRead }}" hint-placeholder-val="{{ false }}"><div class="fx col g6"><p style="margin:0;font-size:13px;line-height:1.5">{{ v.ai.read }}</p><span class="t11 mut">{{ v.ai.until }}</span></div></sc-if>', ''],
  // Fable audit 2026-12-12: the ticket's TP/SL box only where TP/SL go with the order (Demo Mode), or while a draft set it so it can be turned off
  ['<button class="cb {{ v.tk.tpslCls }}" onClick="{{ h.tpsl }}" style="height:26px"><i class="box"><i class="ic i-check " style="width:12px;height:12px;color:#10200A" aria-hidden="true"></i></i>Take profit / Stop loss</button>', '<sc-if value="{{ v.tk.tpslAvail }}" hint-placeholder-val="{{ true }}"><button class="cb {{ v.tk.tpslCls }}" onClick="{{ h.tpsl }}" style="height:26px"><i class="box"><i class="ic i-check " style="width:12px;height:12px;color:#10200A" aria-hidden="true"></i></i>Take profit / Stop loss</button></sc-if>'],
  ['<span>{{ v.posCount }} positions open</span>', '<span>{{ v.posLine }}</span>'],
  ['<div class="t13 mut">Seeker wallet. Holds a Seeker Genesis Token.</div>', '<sc-if value="{{ v.me.sgtLine }}" hint-placeholder-val="{{ true }}"><div class="t13 mut">{{ v.me.sgtLine }}</div></sc-if>'],
]
// [start, end, replacement]: replaces the part of the template from start through end
const TEMPLATE_RANGES = [
  // operator 2026-12-10: Alerts are removed (the basis tab's alert card and the Account row)
  [
    '<button class="card press fx ai g12" onClick="{{ h.alertSheet }}"',
    'For example, wider than +15 bps</div></div><i class="ic i-chevr mut" style="width:18px;height:18px;" aria-hidden="true"></i></button>',
    '',
  ],
  [
    '<button class="row press" style="min-height:62px;width:100%;text-align:left" onClick="{{ h.openAlerts }}">',
    'Basis, funding, margin health, price</div></div><i class="ic i-chevr mut" style="width:20px;height:20px;" aria-hidden="true"></i></button>',
    '',
  ],
  // the Trade market picker: one row per Trade market instead of four fixed rows, in a scroll box
  [
    '<button class="card press fx ai g12 {{ v.mp.SOL }}"',
    '{{ v.mp.HYPEc }}" hint-placeholder-val="{{ false }}"><i class="ic i-check acc" style="width:20px;height:20px;" aria-hidden="true"></i></sc-if></button>',
    '<div class="fx col g8" style="max-height:560px;overflow-y:auto"><sc-for list="{{ v.mpl }}" as="p" hint-placeholder-count="4"><button class="card press fx ai g12 {{ p.cls }}" onClick="{{ p.pick }}" style="height:60px;padding:0 14px;width:100%;text-align:left;flex:none"><img src="{{ p.icon }}" alt="" style="width:28px;height:28px;border-radius:50%;flex:none;display:block;"><div class="f1"><div class="t15 w6">{{ p.sym }}-PERP</div><div class="t12 mut">Up to {{ p.max }}x</div></div><sc-if value="{{ p.on }}" hint-placeholder-val="{{ false }}"><i class="ic i-check acc" style="width:20px;height:20px;" aria-hidden="true"></i></sc-if></button></sc-for></div>',
  ],
]
// [start, end, before, after]: wraps the part of the template from start through end
const TEMPLATE_WRAPS = [
  // the Assets overview's Recent activity rows are the design's sample: not shown for a real wallet
  ['<div class="fx jb ai" style="padding-top:6px"><span class="eb">Recent activity</span>', 'Opened 3.516 SOL long at $139.80</div><div class="t12 mut" style="margin-top:2px">1d ago</div></div><span class="fx ai g4 num t12 mut">5e1b…a73<i class="ic i-ext " style="width:14px;height:14px;" aria-hidden="true"></i></span></div></div>', '<sc-if value="{{ v.sampleActivity }}" hint-placeholder-val="{{ true }}">', '</sc-if>'],
  ['<div class="fx ai g10" style="margin:4px 16px 20px;', 'onClick="{{ h.openStop }}">Revoke</button></div>', '<sc-if value="{{ v.ag.own }}" hint-placeholder-val="{{ true }}">', '</sc-if>'],
  [
    '<div style="flex:none;padding:8px 16px 14px;background:#15191D;border-top:1px solid rgba(255,255,255,.07)" class="fx g8"><button class="btn btn-s press" style="flex:1;height:48px;font-size:14px" onClick="{{ h.pause }}">',
    'Stop and withdraw</button></div>',
    '<sc-if value="{{ v.ag.own }}" hint-placeholder-val="{{ true }}">',
    '</sc-if><sc-if value="{{ v.ag.ro }}" hint-placeholder-val="{{ false }}"><div style="flex:none;padding:8px 16px 14px;background:#15191D;border-top:1px solid rgba(255,255,255,.07)" class="fx g8"><button class="btn btn-p press" style="flex:1;height:48px;font-size:14px" onClick="{{ v.ag.copy }}">Copy strategy</button></div></sc-if>',
  ],
]
function patchTemplate(file, html) {
  if (file === 'QuickGuide.dc.html') {
    // Fable re-audit 2026-12-12: the agent key signs an Arbitrage swap, not the owner
    const from = "text: 'You signed the swap'"
    if (html.split(from).length !== 2) throw new Error('quick guide anchor not found once: ' + from)
    return html.split(from).join("text: 'The agent signed the swap'")
  }
  if (file !== 'Main.dc.html') return html
  html = sigmaTemplate(html)
  html = demoTemplate(html)
  for (const [from, to, count = 1] of TEMPLATE_PATCHES) {
    if (html.split(from).length - 1 !== count) throw new Error(`template anchor not found ${count} time(s): ${from}`)
    html = html.split(from).join(to)
  }
  {
    const from = '<div class="lbl">Margin ratio</div>'
    if (!html.includes(from)) throw new Error('template anchor not found: ' + from)
    html = html.split(from).join('<div class="lbl">Est. margin ratio</div>')
  }
  for (const [start, end, replacement] of TEMPLATE_RANGES) {
    if (html.split(start).length !== 2) throw new Error(`template range start not found once: ${start.slice(0, 60)}`)
    const i = html.indexOf(start)
    const j = html.indexOf(end, i)
    if (j < 0) throw new Error(`template range end not found: ${end.slice(0, 60)}`)
    html = html.slice(0, i) + replacement + html.slice(j + end.length)
  }
  for (const [start, end, before, after] of TEMPLATE_WRAPS) {
    if (html.split(start).length !== 2) throw new Error(`template wrap start not found once: ${start.slice(0, 60)}`)
    const i = html.indexOf(start)
    const j = html.indexOf(end, i)
    if (j < 0) throw new Error(`template wrap end not found: ${end}`)
    html = html.slice(0, i) + before + html.slice(i, j + end.length) + after + html.slice(j + end.length)
  }
  // a running agent's read-only page (scripts/patches/runs.mjs)
  if (file === 'Main.dc.html') html = runsTemplate(html)
  return html
}

// live components that replace the design's static charts
let liveImports = new Set()
let priceChartDone = false
const LIVE_SVGS = { 'Basis in basis points over time': 'BasisChart', 'Funding rate history': 'FundingChart' }

const CSS_OVERRIDES = [
  ['.ot button', 'text-align:center'],
  // dApp Store review 2026-12-11: the toast pill sat at left:50% (its translateX(-50%) was lost to the
  // enter motion) and its one-line text was clipped; it now spans the screen inside 16 px margins and wraps
  ['.toast2', 'left:16px;right:16px;transform:none;white-space:normal;justify-content:center;border-radius:12px'],
  // Fable audit 2026-12-11: the switch knob sat below its track (an inline knob in a centred line box)
  ['.sw', 'display:flex'],
]

const sha = (s) => createHash('sha256').update(s).digest('hex')
const read = (f) => readFileSync(join(SRC, f), 'utf8')

// ---------------------------------------------------------------- CSS

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

// returns [selector, body][] for plain rules; skips @media and @keyframes
function parseCss(css) {
  css = stripComments(css)
  const out = []
  let i = 0
  while (i < css.length) {
    const open = css.indexOf('{', i)
    if (open < 0) break
    const sel = css.slice(i, open).trim()
    // find the matching close
    let depth = 1
    let j = open + 1
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth++
      else if (css[j] === '}') depth--
      j++
    }
    const body = css.slice(open + 1, j - 1).trim()
    if (!sel.startsWith('@')) out.push([sel, body])
    i = j
  }
  return out
}

// ---------------------------------------------------------------- icons

function decodeDataSvg(url) {
  const m = /^data:image\/svg\+xml,(.*)$/s.exec(url)
  if (!m) return null
  return decodeURIComponent(m[1])
}

function svgElements(svg) {
  const doc = parseDocument(svg, { xmlMode: true })
  const els = []
  let sw
  const walk = (n) => {
    if (n.type !== 'tag') return
    const a = n.attribs || {}
    if (n.name === 'svg' && a['stroke-width']) sw = parseFloat(a['stroke-width'])
    if (n.name === 'path') els.push(['path', a.d])
    else if (n.name === 'circle') els.push(['circle', a.cx, a.cy, a.r])
    else if (n.name === 'rect') els.push(['rect', a.x || '0', a.y || '0', a.width, a.height, a.rx || '0'])
    else if (n.name === 'line') els.push(['line', a.x1, a.y1, a.x2, a.y2])
    else if (n.name === 'polyline') els.push(['polyline', a.points])
    else if (n.name === 'polygon') els.push(['polygon', a.points])
    ;(n.children || []).forEach(walk)
  }
  doc.children.forEach(walk)
  return { els, sw }
}

// blob id -> asset file in assets/proto
const BLOBS = {
  fa22fd138e490d2489abdd3d230a9b31: 'sol.svg',
  a25cb771faef970551e1b773bbd4fb7e: 'btc.svg',
  '3143f815a76bbff13ced9c228456da7d': 'eth.svg',
  f07c6816249dfa68440f8eb62d523093: 'hype.svg',
  '6d29a7098f5b7841ba7571208930298d': 'phantom.svg',
  '160a93adbdc3c0aaf056d0f92ad23ec3': 'solflare.svg',
  bae378a0081210a4069503c2c72bef91: 'jupiter.svg',
  ea03d6b3461a336cbc40837ad5e60f0c: 'usdc.svg',
  '19adbac1729d6569226c8334b6e491e1': 'logo-4l.png',
  dc17b5dce6f95f57ebdd6927db8fea64: 'logo-4l.png',
  '7223cdbd3f3c79c9b52253c054578040': 'phoenix.png',
  '96f9963e61749ae236f052155ca47f12': 'i-dca.png',
  ebc475776acbfe7562f6fd82807e7b58: 'i-dca.png',
  b0c2136fde6884307177aca881ee69da: 'i-smart.png',
  e5e706c85940e96ee59d35e6aed014ce: 'pet-idle.png',
  a347053d1515667158c7acb56b712cf3: 'pet-wait.png',
}

function svgAsset(file) {
  let xml = readFileSync(join(ROOT, 'assets', 'proto', file), 'utf8').replace(/<\?xml[^>]*\?>/, '')
  if (file === 'solflare.svg') {
    xml = xml.replace('class="cls-2"', 'fill="#FFEF46" class="cls-2"').replace('class="cls-1"', 'fill="#02050A" class="cls-1"')
  }
  return xml
}

// ---------------------------------------------------------------- template -> TSX

const INLINE_TEXT_TAGS = new Set(['span', 'b', 'u', 'font', 'a', 'small', 'em', 'strong', 'br'])
const BLOCK_TAGS = new Set(['div', 'p', 'nav', 'section', 'header', 'footer', 'ul', 'li', 'form', 'label'])
const BOX_PROPS = /^(display|position|width|height|min-width|min-height|max-width|max-height|padding|padding-\w+|margin|margin-\w+|background|background-color|border|border-\w+|flex|flex-\w+|gap|inset|top|left|right|bottom|transform|overflow)$/

let classDisplay = new Map() // simple class -> display value
let boxyClasses = new Set()
let absClasses = new Set() // classes that position an element out of flow

function indexClasses(rules) {
  classDisplay = new Map()
  boxyClasses = new Set()
  absClasses = new Set()
  for (const [group, body] of rules) {
    for (const sel of group.split(',')) {
      const m = /^\.([a-zA-Z0-9_-]+)$/.exec(sel.trim())
      if (!m) continue
      const k = m[1]
      for (const d of body.split(';')) {
        const i = d.indexOf(':')
        if (i < 0) continue
        const p = d.slice(0, i).trim()
        const v = d.slice(i + 1).trim()
        if (p === 'display') classDisplay.set(k, v)
        if (p === 'position' && /absolute|fixed/.test(v)) absClasses.add(k)
        if (BOX_PROPS.test(p)) boxyClasses.add(k)
      }
    }
  }
}

function staticClasses(cls) {
  return (cls || '').replace(/\{\{[^}]*\}\}/g, ' ').split(/\s+/).filter(Boolean)
}

function inlineDisplay(style) {
  const m = /(?:^|;)\s*display\s*:\s*([a-z-]+)/.exec(style || '')
  return m ? m[1] : undefined
}

function styleIsBoxy(style) {
  if (!style) return false
  return style.split(';').some((d) => BOX_PROPS.test(d.split(':')[0]?.trim() || ''))
}

function displayOf(el) {
  const a = el.attribs || {}
  const d = inlineDisplay(a.style)
  if (d) return d
  for (const c of staticClasses(a.class)) if (classDisplay.has(c)) return classDisplay.get(c)
  if (BLOCK_TAGS.has(el.name)) return 'block'
  if (['button', 'input', 'img', 'svg'].includes(el.name)) return 'inline-block'
  return 'inline'
}

const isText = (n) => n.type === 'text'
const isTag = (n) => n.type === 'tag' || n.type === 'script' || n.type === 'style'
const isWrapper = (n) => isTag(n) && (n.name === 'sc-if' || n.name === 'sc-for')

function isTextOnly(n) {
  if (isText(n)) return true
  if (!isTag(n)) return true
  if (isWrapper(n)) return (n.children || []).every(isTextOnly)
  if (!INLINE_TEXT_TAGS.has(n.name)) return false
  const a = n.attribs || {}
  if (n.name === 'br') return true
  if (staticClasses(a.class).some((c) => boxyClasses.has(c) || c === 'ic' || c === 'pet' || c === 'dot')) return false
  if (styleIsBoxy(a.style)) return false
  return (n.children || []).every(isTextOnly)
}

function isOutOfFlow(n) {
  const a = n.attribs || {}
  if (/(^|;)s*positions*:s*(absolute|fixed)/.test(a.style || '')) return true
  return staticClasses(a.class).some((c) => absClasses.has(c))
}

function isInlineLevel(n) {
  if (isText(n)) return true
  if (!isTag(n)) return false
  if (isWrapper(n)) return (n.children || []).every(isInlineLevel)
  if (n.name === 'dc-import') return false
  if (isOutOfFlow(n)) return false
  if (isTextOnly(n)) return true
  return displayOf(n).startsWith('inline')
}

function isFlexContainer(el) {
  const d = displayOf(el)
  return d === 'flex' || d === 'inline-flex' || d === 'grid' || d === 'inline-grid'
}

// ---- expressions

let scopes = []
let holeRoots = new Set()
const JS_LIT = /^(true|false|null|undefined|-?\d+(\.\d+)?)$/

function pathExpr(p) {
  p = p.trim()
  if (JS_LIT.test(p)) return p
  if (/^'[^']*'$/.test(p)) return p
  const segs = p.split('.')
  if (!/^[A-Za-z_$][\w$]*$/.test(segs[0])) throw new Error('unsupported hole: ' + p)
  if (scopes.some((s) => s.includes(segs[0]))) segs[0] = '$' + segs[0]
  else holeRoots.add(segs[0])
  return segs.map((s, i) => (i === 0 ? s : /^\d+$/.test(s) ? `?.[${s}]` : /^[A-Za-z_$][\w$]*$/.test(s) ? `?.${s}` : `?.[${JSON.stringify(s)}]`)).join('')
}

const HOLE_RE = /\{\{\s*([^}]*?)\s*\}\}/g

function valueExpr(str) {
  // whole-string hole: raw value; mixed: template literal
  const whole = /^\{\{\s*([^}]*?)\s*\}\}$/.exec(str)
  if (whole) return pathExpr(whole[1])
  if (!str.includes('{{')) return JSON.stringify(str)
  let out = '`'
  let last = 0
  str.replace(HOLE_RE, (m, p, off) => {
    out += str.slice(last, off).replace(/[`\\]/g, (c) => '\\' + c).replace(/\$\{/g, '\\${')
    out += '${' + pathExpr(p) + ' ?? ""}'
    last = off + m.length
    return m
  })
  out += str.slice(last).replace(/[`\\]/g, (c) => '\\' + c).replace(/\$\{/g, '\\${') + '`'
  return out
}

function textParts(str) {
  // returns JSX children for a text run with holes
  const parts = []
  let last = 0
  str.replace(HOLE_RE, (m, p, off) => {
    if (off > last) parts.push(JSON.stringify(str.slice(last, off)))
    parts.push(pathExpr(p))
    last = off + m.length
    return m
  })
  if (last < str.length) parts.push(JSON.stringify(str.slice(last)))
  return parts.map((p) => `{${p}}`).join('')
}

// ---- attributes

// onSwipeDown and onSwipeUp are the app's own: the runtime turns them into a drag on a sheet or the Sigma panel
const EVENT_MAP = { onClick: 'click', onChange: 'change', onKeyDown: 'keydown', onSwipeDown: 'swipedown', onSwipeUp: 'swipeup' }
const BOOL_ATTRS = new Set(['disabled'])
const KEEP_ATTRS = new Set(['disabled', 'aria-label', 'value', 'placeholder', 'inputmode', 'type', 'min', 'max', 'step', 'src', 'alt', 'width', 'height', 'color', 'viewBox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'])

function attrsOf(el, { isRoot = false } = {}) {
  const a = el.attribs || {}
  const props = []
  if (a.class) props.push(`c={${valueExpr(a.class)}}`)
  if (a.style) {
    let st = a.style
    if (isRoot) st = st.replace(/(^|;)\s*(width|height)\s*:[^;]*/g, '$1')
    props.push(`s={${valueExpr(st)}}`)
  }
  const on = []
  const kept = []
  for (const [k, v] of Object.entries(a)) {
    if (EVENT_MAP[k]) on.push(`${EVENT_MAP[k]}: ${valueExpr(v)}`)
    else if (KEEP_ATTRS.has(k)) kept.push(`${JSON.stringify(k)}: ${v === '' && BOOL_ATTRS.has(k) ? 'true' : valueExpr(v)}`)
  }
  if (on.length) props.push(`on={{ ${on.join(', ')} }}`)
  if (kept.length) props.push(`a={{ ${kept.join(', ')} }}`)
  return props.join(' ')
}

// ---- svg

const SVG_TAGS = { line: 'Line', rect: 'Rect', text: 'SvgText', polyline: 'Polyline', circle: 'Circle', path: 'Path', polygon: 'Polygon', g: 'G', defs: 'Defs', linearGradient: 'LinearGradient', lineargradient: 'LinearGradient', stop: 'Stop', tspan: 'TSpan', clipPath: 'ClipPath' }
const SVG_SKIP_ATTRS = new Set(['class', 'style', 'role', 'aria-hidden', 'aria-label', 'xmlns'])

function camel(k) {
  return k.replace(/-(\w)/g, (_, c) => c.toUpperCase())
}

function svgFont(a) {
  const w = parseInt(a['font-weight'] || '400', 10)
  if (/mono/i.test(a['font-family'] || '')) return 'monospace'
  return w >= 600 ? 'Inter_600SemiBold' : w >= 500 ? 'Inter_500Medium' : 'Inter_400Regular'
}

function compileSvgNode(n) {
  if (isText(n)) {
    const t = n.data.replace(/\s+/g, ' ')
    return t.trim() ? textParts(t) : ''
  }
  if (!isTag(n)) return ''
  if (n.name === 'sc-if') return compileIf(n, (kids) => kids.map(compileSvgNode).join(''))
  if (n.name === 'sc-for') return compileFor(n, (kids) => kids.map(compileSvgNode).join(''))
  const comp = SVG_TAGS[n.name]
  if (!comp) {
    unknownTags.add('svg:' + n.name)
    return ''
  }
  const a = n.attribs || {}
  const props = []
  for (const [k, v] of Object.entries(a)) {
    if (SVG_SKIP_ATTRS.has(k) || k.startsWith('aria-')) continue
    if (k === 'font-family') {
      props.push(`fontFamily="${svgFont(a)}"`)
      continue
    }
    if (k === 'font-weight') continue
    props.push(`${camel(k)}={${valueExpr(v)}}`)
  }
  const kids = (n.children || []).map(compileSvgNode).join('')
  return kids ? `<${comp} ${props.join(' ')}>${kids}</${comp}>` : `<${comp} ${props.join(' ')} />`
}

// ---- elements

const unknownTags = new Set()
const imports = new Set()

function compileIf(n, compileKids) {
  const cond = pathExpr(/^\{\{\s*([^}]*?)\s*\}\}$/.exec(n.attribs.value || '{{ false }}')[1])
  const body = compileKids(n.children || [])
  return `{${cond} ? (<>${body}</>) : null}`
}

function compileFor(n, compileKids) {
  const list = pathExpr(/^\{\{\s*([^}]*?)\s*\}\}$/.exec(n.attribs.list)[1])
  const as = n.attribs.as || 'item'
  scopes.push([as])
  const body = compileKids(n.children || [])
  scopes.pop()
  return `{(${list} ?? []).map(($${as}, $i) => (<React.Fragment key={$i}>${body}</React.Fragment>))}`
}

function normalizeRun(nodes) {
  // trims leading and trailing whitespace of a text run
  return nodes
}

function compileInline(n) {
  if (isText(n)) {
    const t = n.data.replace(/\s+/g, ' ')
    return t ? textParts(t) : ''
  }
  if (!isTag(n)) return ''
  if (n.name === 'br') return '{"\\n"}'
  if (n.name === 'sc-if') return compileIf(n, (kids) => kids.map(compileInline).join(''))
  if (n.name === 'sc-for') return compileFor(n, (kids) => kids.map(compileInline).join(''))
  const inner = (n.children || []).map(compileInline).join('')
  return `<X t="${n.name}" ${attrsOf(n)}>${inner}</X>`
}

function trimRun(run) {
  // drop leading/trailing pure-whitespace text and trim edge text nodes
  const r = run.slice()
  while (r.length && isText(r[0]) && !r[0].data.trim()) r.shift()
  while (r.length && isText(r[r.length - 1]) && !r[r.length - 1].data.trim()) r.pop()
  if (!r.length) return r
  if (isText(r[0])) r[0] = { ...r[0], data: r[0].data.replace(/^\s+/, '') }
  const L = r.length - 1
  if (isText(r[L])) r[L] = { ...r[L], data: r[L].data.replace(/\s+$/, '') }
  return r
}

function compileChildren(children, flexParent) {
  const out = []
  let idx = 0
  if (flexParent) {
    for (const n of children) {
      if (isText(n)) {
        const t = n.data.replace(/\s+/g, ' ').trim()
        if (t) out.push(`<X>${textParts(t)}</X>`)
      } else if (isTag(n)) {
        if (isWrapper(n)) out.push(compileWrapper(n, true))
        else if (isTextOnly(n) && n.name !== 'br') out.push(compileInline(n))
        else out.push(compileElement(n, idx++))
      }
    }
    return out.join('')
  }
  // block parent: group inline-level runs
  let run = []
  const flush = () => {
    const r = trimRun(run)
    run = []
    if (!r.length) return
    if (r.every(isTextOnly)) {
      if (r.length === 1 && isTag(r[0]) && !isWrapper(r[0]) && r[0].name !== 'br') out.push(compileInline(r[0]))
      else out.push(`<X>${r.map(compileInline).join('')}</X>`)
    } else {
      const parts = []
      let txt = []
      const flushTxt = () => {
        const tr = trimRun(txt)
        txt = []
        if (tr.length) parts.push(`<X>${tr.map(compileInline).join('')}</X>`)
      }
      for (const n of r) {
        if (isTextOnly(n)) txt.push(n)
        else {
          flushTxt()
          parts.push(isWrapper(n) ? compileWrapper(n, true) : compileElement(n, idx++))
        }
      }
      flushTxt()
      out.push(`<R>${parts.join('')}</R>`)
    }
  }
  for (const n of children) {
    if (isText(n) || (isTag(n) && isInlineLevel(n))) run.push(n)
    else if (isTag(n)) {
      flush()
      if (isWrapper(n)) out.push(compileWrapper(n, false))
      else out.push(compileElement(n, idx++))
    }
  }
  flush()
  return out.join('')
}

function compileWrapper(n, flexParent) {
  if (n.name === 'sc-if' && /^\{\{\s*v\.ch\.\w+\s*\}\}$/.test(n.attribs.value || '')) {
    liveImports.add('PriceChart')
    if (priceChartDone) return ''
    priceChartDone = true
    return '<PriceChart sym={v?.chart?.sym} tf={v?.chart?.tf} />'
  }
  if (n.name === 'sc-if') return compileIf(n, (kids) => compileChildren(kids, flexParent))
  return compileFor(n, (kids) => compileChildren(kids, flexParent))
}

let componentImports = new Set()

// design-tool rows that preview states ("Simulate" chips) are not part of the app
function isDesignToolRow(el) {
  return (el.children || []).some((c) => isTag(c) && c.name === 'span' && (c.children || []).map((t) => t.data || '').join('').trim() === 'Simulate')
}

const textOf = (el) => (el.children || []).map((t) => (t.type === 'text' ? t.data : '')).join('').trim()
const isBacktestFootnote = (el) => el.name === 'div' && textOf(el).startsWith('Backtests replay')
const isSeekerLetterTile = (el) => el.name === 'div' && textOf(el) === 'S' && /background:#2E373F/.test(el.attribs?.style || '')

function compileElement(el, index, opts = {}) {
  if (isDesignToolRow(el)) return ''
  if (isBacktestFootnote(el)) return ''
  if (isSeekerLetterTile(el)) return `<E t="div" ${attrsOf(el)}><Img s={"width:40px;height:40px;border-radius:8px"} a={{ src: "seeker" }} /></E>`
  const a = el.attribs || {}
  const cls = staticClasses(a.class)
  const props = attrsOf(el, opts)
  const iAttr = index !== undefined ? ` i={${index}}` : ''
  if (el.name === 'i' && cls.includes('ic')) return `<Ic ${props} />`
  if (cls.includes('pet')) return `<Pet ${props} />`
  if (el.name === 'img') return `<Img ${props} />`
  if (el.name === 'svg' && (el.children || []).some((k) => k.attribs?.points === '{{ c.line }}')) {
    liveImports.add('CardSpark')
    return '<CardSpark c={$c} />'
  }
  if (el.name === 'svg' && a['aria-label'] === 'Agent run chart') {
    liveImports.add('RunChart')
    return '<RunChart run={v?.ag?.chart} />'
  }
  if (el.name === 'svg' && LIVE_SVGS[a['aria-label']]) {
    const comp = LIVE_SVGS[a['aria-label']]
    liveImports.add(comp)
    return `<${comp} sym={v?.chart?.sym} />`
  }
  if (el.name === 'svg') {
    const kids = (el.children || []).map(compileSvgNode).join('')
    return `<SvgE t="svg" ${props}>${kids}</SvgE>`
  }
  if (el.name === 'input') return `<E t="input" ${props} />`
  if (el.name === 'dc-import') {
    const name = a.name
    componentImports.add(name)
    const p = Object.entries(a)
      .filter(([k]) => !['name', 'hint-size'].includes(k) && !k.startsWith('hint-'))
      .map(([k, v]) => `${camel(k)}={${valueExpr(v)}}`)
      .join(' ')
    return `<${name}Logic ${p} />`
  }
  if (el.name === 'button' && cls.includes('launch')) {
    const kids = compileChildren(el.children || [], true)
    return `<Launch t="button" ${props}>${kids}</Launch>`
  }
  if (!['div', 'span', 'button', 'label', 'nav', 'p', 'b', 'u', 'font', 'i', 'a', 'small', 'section'].includes(el.name)) unknownTags.add(el.name)
  const kids = compileChildren(el.children || [], isFlexContainer(el))
  return `<E t="${el.name}"${iAttr} ${props}>${kids}</E>`
}

// ---------------------------------------------------------------- per file

function compileDc(file, name) {
  const html = read(file)
  const doc = parseDocument(patchTemplate(file, html), { lowerCaseTags: false, lowerCaseAttributeNames: false, recognizeSelfClosing: true, decodeEntities: true })
  let xdc
  let script
  const find = (n) => {
    if (n.type === 'tag' && n.name === 'x-dc') xdc = n
    if ((n.type === 'script' || n.type === 'tag') && n.name === 'script' && n.attribs?.type === 'text/x-dc') script = n
    ;(n.children || []).forEach(find)
  }
  doc.children.forEach(find)
  const helmet = xdc.children.find((n) => isTag(n) && n.name === 'helmet')
  const helmetCss = helmet ? helmet.children.filter((n) => n.name === 'style').map((s) => s.children.map((c) => c.data).join('')).join('\n') : ''
  const roots = xdc.children.filter((n) => isTag(n) && n.name !== 'helmet')
  scopes = []
  holeRoots = new Set()
  componentImports = new Set()
  liveImports = new Set()
  priceChartDone = false
  const body = roots.map((r, k) => compileElement(r, undefined, { isRoot: k === 0 })).join('')
  const logicSrc = script.children.map((c) => c.data).join('')
  const dataProps = JSON.parse(script.attribs['data-props'] || '{}')
  return { html, body, helmetCss, logicSrc, dataProps, components: [...componentImports], live: [...liveImports].sort(), roots: [...holeRoots].sort() }
}

function header(srcName, srcSha) {
  return `// GENERATED by scripts/compile-design.mjs from design/claude-design/${srcName}\n// Claude Design artifact version ${ARTIFACT_VERSION}, source sha256 ${srcSha}\n// Do not edit by hand: change the design or the compiler and run npm run design:compile.\n`
}

function viewFile(name, srcName, src, compiled) {
  const comps = compiled.components.map((c) => `import { ${c}Logic } from './${c}Logic'\n`).join('')
  return `${header(srcName, sha(src))}// @ts-nocheck
import React from 'react'
import { Circle, ClipPath, Defs, Line, LinearGradient, Path, Polygon, Polyline, Rect, Stop, Text as SvgText, TSpan } from 'react-native-svg'
import { G } from '../runtime/svg'
import { E, X, R, Ic, Img, SvgE, Pet, Launch } from '../runtime/E'
${compiled.live.length ? `import { ${compiled.live.join(', ')} } from '../../live/charts'\n` : ''}${comps}
export function render${name}(ctx: any) {
  const { ${compiled.roots.join(', ')} } = ctx ?? {}
  return (${compiled.body})
}
`
}

// The prototype's SETUPS table is a snapshot of the web marketplace's backtest catalog
// (web/fixtures/marketplace-ranked.json, the same file sol.4lpha.tech bundles). Every row must still
// exist there (same strategy, market, leverage and APR) or the compile fails; the 30-day window
// statistics are taken from the catalog, with the window returns the Grid card's histogram draws.
const WEB_CATALOG = join(ROOT, '..', 'web', 'fixtures', 'marketplace-ranked.json')
function withWebBacktests(code) {
  const start = code.indexOf('const SETUPS = ')
  if (start < 0) throw new Error('SETUPS not found in the logic')
  const end = code.indexOf('\n', start)
  const setups = JSON.parse(code.slice(start + 'const SETUPS = '.length, end).replace(/;\s*$/, ''))
  const rows = JSON.parse(readFileSync(WEB_CATALOG, 'utf8')).rows
  for (const [strategy, byMarket] of Object.entries(setups)) {
    for (const [market, list] of Object.entries(byMarket)) {
      for (const r of list) {
        const hit = rows.find((x) => x.strategy === strategy && x.market === market && x.leverage === r.lev && Math.abs(x.apr - r.apr) < 1e-7)
        if (!hit) throw new Error(`setup not in the web catalog: ${strategy} ${market} ${r.title}`)
        const w = hit.windows
        if (w) Object.assign(r, { win: w.winRate, mean: w.mean, median: w.median, p10: w.p10, worst: w.worst, rets: (w.returns || []).map((x) => Math.round(x * 1e5) / 1e5) })
      }
    }
  }
  return code.slice(0, start) + 'const SETUPS = ' + JSON.stringify(setups) + ';' + code.slice(end)
}

// Main's logic reads live market data (src/live/market.ts) in place of its fixtures. Each patch
// must find its anchor exactly once, so a changed design fails the compile instead of showing fixtures.
function liveLogic(code) {
  const once = (from) => {
    const n = code.split(from).length - 1
    if (n !== 1) throw new Error(`live patch anchor found ${n} times: ${from.slice(0, 70)}`)
  }
  const swap = (from, to) => {
    once(from)
    code = code.replace(from, () => to)
  }
  const range = (start, end, to) => {
    once(start)
    const i = code.indexOf(start)
    const j = code.indexOf(end, i)
    if (j < 0) throw new Error(`live patch end not found: ${end}`)
    code = code.slice(0, i) + to + code.slice(j + end.length)
  }
  // the market table: every live field starts blank and is filled from the routes
  swap("const ORDER = ['SOL', 'BTC', 'ETH', 'HYPE'];", "const ORDER = ['SOL', 'BTC', 'ETH', 'HYPE'];\nbindMarketTable(MK, ICON);")
  // Trade and Markets: the top Phoenix markets (operator 2026-12-09: 20 on mobile, the web offers 50);
  // agents keep their four markets (ORDER)
  swap('const rows = ORDER.map((k) => {', 'const rows = tradeSymbols(ORDER).filter((k) => MK[k]).map((k) => {')
  swap("v.mp = {}; ORDER.forEach((x) => { v.mp[x] = s.sym === x ? 'sel' : ''; v.mp[x + 'c'] = s.sym === x; });", "v.mp = {}; ORDER.forEach((x) => { v.mp[x] = s.sym === x ? 'sel' : ''; v.mp[x + 'c'] = s.sym === x; });\n    v.mpl = tradeSymbols(ORDER).filter((x) => MK[x]).map((x) => ({ sym: x, icon: ICON[x], max: MK[x].max, cls: s.sym === x ? 'sel' : '', on: s.sym === x, pick: () => { const c = this.cur(); this.setState({ sym: x, lev: Math.min(c.lev, MK[x].max), levDraft: Math.min(c.lev, MK[x].max), limitStr: '' }); this.closeSheet(); } }));")
  swap('const marks = mx === 40 ? [1, 10, 20, 30, 40] : mx === 10 ? [1, 3, 5, 8, 10] : [1, 5, 10, 15, 20, 25];', 'const marks = mx === 40 ? [1, 10, 20, 30, 40] : mx === 10 ? [1, 3, 5, 8, 10] : mx === 25 ? [1, 5, 10, 15, 20, 25] : [...new Set([1, Math.round(mx / 4), Math.round(mx / 2), Math.round(mx * 3 / 4), mx])].filter((x) => x >= 1);')
  // mkt(): live values, no simulated motion
  range('const i = ORDER.indexOf(sym); const m = MK[sym]; const t = s.t || 0;', 'chg: m.chg + (mark / m.mark - 1) * 100, fund: m.fund };', 'return liveMkt(MK, sym);')
  // re-render on new data, and tell the poller which screen is on
  swap('  componentDidMount() {\n', "  componentDidMount() {\n    this.unsubBack = onHardwareBack(() => this.hwBack());\n    this.unsubLive = subscribeMarket((m) => this.liveUpdate(m));\n    wantMarket(this.cur());\n    // the wallet the user signed in with comes back after a restart; a disconnect in the wallet signs out\n    this.unsubWallet = onWalletAddress((a) => { const c = this.cur(); if (a && c.auth === 'guest' && !c.demo) this.setState({ auth: 'in', realWallet: a }); else if (!a && c.realWallet) this.setState({ auth: 'guest', realWallet: null, stack: [], tab: 'markets' }); });\n")
  swap('componentWillUnmount() { clearInterval(this.iv); (this.tm || []).forEach(clearTimeout); }', 'componentWillUnmount() { clearInterval(this.iv); (this.tm || []).forEach(clearTimeout); if (this.unsubLive) this.unsubLive(); }\n  componentDidUpdate() { wantMarket(this.cur()); }')
  swap("h.retry = () => { this.setState({ data: 'loading' }); this.later(() => this.setState({ data: 'live' }), 900); };", "h.retry = () => { this.setState({ data: 'loading' }); marketRetry(); };")
  // the Account page's Terms of use and Privacy policy rows (TEMPLATE_PATCHES) open the live pages
  swap("h.retry = () => { this.setState({ data: 'loading' }); marketRetry(); };", "h.retry = () => { this.setState({ data: 'loading' }); marketRetry(); };\n    h.openTerms = () => openLink('https://sol.4lpha.tech/terms'); h.openPrivacy = () => openLink('https://sol.4lpha.tech/privacy');")
  // order book
  range('const tick = tm.mark * 0.00007; const unit = 1600 / tm.mark;', 'v.asks = mk(1).reverse(); v.bids = mk(-1);', 'const lb = liveBook(s.sym, (n) => this.px(s.sym, n), (n) => fmt(n, MK[s.sym].sdp > 2 ? 3 : 1)); v.asks = lb.asks; v.bids = lb.bids;')
  // next funding: hourly settlement
  swap('const secs = Math.max(0, 2052 - Math.round(t * 1.6));', 'const secs = secsToNextHour();')
  swap('const r = 50 + 9 * Math.sin(t * 0.45);', 'const r = liveBookRatio(s.sym);')
  // a missing number is neutral, not red
  swap("function tone(n) { return n >= 0 ? 'pos' : 'negt'; }", "function tone(n) { return n >= 0 ? 'pos' : n < 0 ? 'negt' : ''; }")
  swap("cls = r.chg >= 0 ? 'up' : 'dn';", "cls = !isFinite(r.chg) ? 'nt0' : r.chg >= 0 ? 'up' : 'dn';")
  // detail: funding history, performance colours, chart, basis stats, stale age
  range('fh: [0, 1, 2, 3, 4, 5].map((i) => {', '}) };', 'fh: liveFundingRows(s.dsym) };')
  swap("c: x.charAt(0) === '-' ? 'negt' : 'pos'", "c: x === '--' ? '' : x.charAt(0) === '-' ? 'negt' : 'pos'")
  swap("v.tf = {}; ['15m', '1H', '4H', '1D'].forEach((x) => { v.tf[x] = s.tf === x ? 'on' : ''; });", "v.tf = {}; ['15m', '1H', '4H', '1D'].forEach((x) => { v.tf[x] = s.tf === x ? 'on' : ''; });\n    v.chart = { sym: s.dsym, tf: s.tf }; v.basis = liveBasisStats(s.dsym); v.staleAgo = liveAgeText(); v.errSub = liveErrorText();")
  // the push preview after an alert showed fixture numbers
  swap('this.later(() => this.setState({ heads: true }), 2600);', '/* push preview off until alerts are real */')
  // Fable re-audit 2026-12-11: Grid's hire page shows the 30-day window distribution (win rate, median, worst) instead
  // of the 330-day backtest APR and net return
  swap(
    "pick: s.aiPicked && sv.i === 0, apr: rPct(R.apr, true), aprCls: tone(R.apr), rLabel: R.mean != null ? 'Mean 30-day PnL' : 'Max drawdown', rVal: R.mean != null ? rPct(R.mean, true) : rPct(R.dd),",
    "pick: s.aiPicked && sv.i === 0, hl: s.strat === 'grid' ? 'Win rate' : 'Backtest APR', apr: s.strat === 'grid' ? (R.win != null ? rPct(R.win) : '--') : rPct(R.apr, true), aprCls: s.strat === 'grid' ? '' : tone(R.apr),\n        rLabel: s.strat === 'grid' ? 'Median 30d' : R.mean != null ? 'Mean 30-day PnL' : 'Max drawdown', rVal: s.strat === 'grid' ? (R.median != null ? rPct(R.median, true) : '--') : R.mean != null ? rPct(R.mean, true) : rPct(R.dd),",
  )
  swap(
    "{ l: 'Net over 330 days', v: rPct(R.net, true), c: tone(R.net) }, ",
    "{ l: 'Worst 30d', v: R.worst != null ? rPct(R.worst, true) : '--', c: tone(R.worst) }, ",
  )
  swap(
    "apr: rPct(o.x.apr, true), aprCls: tone(o.x.apr),\n        rl: o.x.mean != null ? 'Mean 30-day PnL' : 'Max drawdown', rv: o.x.mean != null ? rPct(o.x.mean, true) : rPct(o.x.dd),",
    "hl: s.strat === 'grid' ? 'Win rate' : 'Backtest APR', apr: s.strat === 'grid' ? (o.x.win != null ? rPct(o.x.win) : '--') : rPct(o.x.apr, true), aprCls: s.strat === 'grid' ? '' : tone(o.x.apr),\n        rl: s.strat === 'grid' ? 'Median 30d' : o.x.mean != null ? 'Mean 30-day PnL' : 'Max drawdown', rv: s.strat === 'grid' ? (o.x.median != null ? rPct(o.x.median, true) : '--') : o.x.mean != null ? rPct(o.x.mean, true) : rPct(o.x.dd),",
  )
  // Fable audit 2026-12-11: a toast that reports an error shows the warning icon
  swap('  toast(msg) {\n    const n = this.cur().toastN + 1;\n    this.setState({ toast: msg, toastN: n });', '  toast(msg, bad) {\n    const n = this.cur().toastN + 1;\n    this.setState({ toast: msg, toastBad: bad || false, toastN: n });')
  swap('v.toastOn = !!s.toast;', "v.toastOn = !!s.toast; v.toastIco = s.toastBad === 'info' ? 'i-info mut' : s.toastBad ? 'i-warn negt' : 'i-ok pos';")
  // Fable audit 2026-12-12: honest intro for the Presets tab, and the TP/SL box only where it works
  swap("intro: 'Analyze reads trend, volatility and funding on ' + s.dmkt + '-PERP and picks from the setups below.',", "intro: 'Backtested setups for ' + s.dmkt + '-PERP. Pick one, check it in Manual, then hire.',")
  swap("tpsl: s.tpsl, tpslCls: s.tpsl ? 'on' : '',", "tpsl: s.tpsl, tpslAvail: !!s.demo || !!s.tpsl, tpslCls: s.tpsl ? 'on' : '',")
  // Fable re-audit 2026-12-12: the owner-only wording for withdrawals (CLAUDE.md custody)
  swap("'-PERP for you. It can never withdraw.'", "'-PERP for you. Only your wallet can withdraw.'")
  swap('the agent can trade but can never withdraw.', 'the agent can trade; only your wallet can withdraw.')
  // dApp Store review 2026-12-11: a toast stays up long enough to read (2.5 s, plus about 60 ms a character, at most 7 s)
  swap(
    'this.later(() => { if (this.cur().toastN === n) this.setState({ toast: null }); }, 2000);',
    'this.later(() => { if (this.cur().toastN === n) this.setState({ toast: null }); }, Math.min(7000, Math.max(2500, 1200 + 60 * String(msg).length)));',
  )
  // marketplace: backtests checked against the web's catalog, Running from the plane, Grid distribution
  code = withWebBacktests(code)
  swap('const running = s.agents.filter((a) => a.strat === st && a.market === mk).length;', 'const running = liveRunning(st, mk);')
  swap('cards.push({ none: false, has: true, iconCls: S.icon,', 'cards.push({ st: st, r0: r0, none: false, has: true, iconCls: S.icon,')
  swap('cards.sort((a, b) => b.order - a.order);', "cards.sort((a, b) => b.order - a.order);\n    cards.forEach((c) => Object.assign(c, c.st === 'grid' && c.r0 && c.r0.win != null\n      ? { grid: true, hl: 'Win rate', apr: rPct(c.r0.win), aprCls: '', l1: 'Median 30d', net: rPct(c.r0.median, true), netCls: tone(c.r0.median), l2: 'Worst 10%', v2: rPct(c.r0.p10, true), v2Cls: tone(c.r0.p10) }\n      : { grid: false, hl: 'Backtest APR', l1: '330D Return', l2: 'Min. Invest.', v2: '10 USDC', v2Cls: '' }, { l3: 'Running', btn: 'Hire' }));")
  // Running tab: the plane's public running agents as run cards; a tap opens the read-only dashboard
  swap('  agentView(s, a) {\n', "  runCard(s, a) {\n    const S = STRATS[a.strategyId] || { name: a.strategyId, icon: '' }; const k = liveRunCard(a);\n    return { st: a.strategyId, run: true, has: true, none: false, iconCls: S.icon, name: S.name, mkt: a.market, coin: ICON[a.market], short: k.short, hasSide: !!k.side, side: k.side, sideCls: k.sideCls, lev: k.lev,\n      hl: 'PnL', apr: k.pnl.pct, aprCls: k.pnl.cls, pnlText: k.pnl.text, grid: false, l1: 'Investment', net: k.invest, netCls: '', l2: 'Run time', v2: k.runtime, v2Cls: '', l3: 'Status', running: k.state, btn: 'Copy',\n      hire: this.guard(() => this.copyRun(a), 'hire'), open: () => this.push('dashboard', { pubRun: a.agentId, btab: 'activity', bdir: 'inR' }) };\n  }\n  copyRun(a) {\n    this.setState(Object.assign({ tab: 'agents', stack: ['deploy'], strat: a.strategyId, dmkt: a.market, aiSel: 0, aiPicked: false, ptab: 'manual', pdir: 'inR', mAmt: '20' }, liveRunDeploy(a)));\n    this.toast('Setup copied to Manual. Check it, then deploy.');\n  }\n  agentView(s, a) {\n")
  swap("open: () => this.push('dashboard', { agentSel: a.id, btab: 'activity', bdir: 'inR' }) };", "open: () => this.push('dashboard', { agentSel: a.id, pubRun: null, btab: 'activity', bdir: 'inR' }) };")
  swap('    const sel = s.agents.find((a) => a.id === s.agentSel) || s.agents[0] || AGENTS0[0];\n    v.ag = this.agentView(s, sel);', "    const sel = s.pubRun ? liveRunAgent(s.pubRun) : (s.agents.find((a) => a.id === s.agentSel) || s.agents[0] || AGENTS0[0]);\n    v.ag = Object.assign(this.agentView(s, sel), sel.pub ? sel.view : { own: true, ro: false, liqNote: 'From your Phoenix account' });\n    if (sel.pub) v.ag.copy = sel.src ? this.guard(() => this.copyRun(sel.src), 'hire') : null;")
  // operator 2026-12-09: only setups with a positive backtest; All shows at most 10, the best of each
  // of the four agents first, then the next best by APR
  swap('v.cards = cards; v.cardsNone = !cards.length;', "const pos = cards.filter((c) => c.order > 0); let shown = mf === 'running' ? liveRuns().map((a) => this.runCard(s, a)) : pos;\n    if (mf === 'all') { shown = []; SORDER.forEach((k) => { const b = pos.find((c) => c.st === k); if (b) shown.push(b); }); pos.forEach((c) => { if (shown.length < 10 && shown.indexOf(c) < 0) shown.push(c); }); shown.sort((a, b) => b.order - a.order); }\n    v.cards = shown; v.cardsNone = !shown.length;")
  // the user's own wallet (src/live/wallet.tsx): Mobile Wallet Adapter sign-in, a message that moves
  // nothing; a signed-in wallet never shows the prototype's fixture account (positions, agents, USDC)
  swap("h.signIn = () => { this.setState({ signing: true }); this.later(() => { this.setState({ signing: false }); this.closeSheet(() => { this.setState({ auth: 'in' }); this.toast('Signed in as ken.skr'); this.runPending(); }); }, 900); };", "h.signIn = () => { if (S().signing) return; this.setState({ signing: true }); walletSignIn().then((r) => { this.setState({ signing: false }); if (r.address) this.closeSheet(() => { this.setState({ auth: 'in', realWallet: r.address, demo: false }); this.toast('Signed in as ' + shortAddress(r.address)); this.runPending(); }); else if (r.error) this.toast(r.error); }); };")
  swap("h.disconnect = () => this.setState({ auth: 'guest', stack: [], tab: 'markets', demo: false });", "h.disconnect = () => { if (S().realWallet) void walletSignOut(); this.setState({ auth: 'guest', realWallet: null, stack: [], tab: 'markets', demo: false }); };")
  swap("if (o.auth === 'guest') { o.hasAccount = false; o.agents = []; o.placed = null; }", "if (o.auth === 'guest' || (o.realWallet && !o.demo)) { o.hasAccount = false; o.agents = []; o.placed = null; }")
  swap("if (s.auth === 'guest') { v.tk.insuff = false; v.tk.fldCls = ''; v.tk.availH = '--';", "if (s.auth === 'guest' || (s.realWallet && !s.demo)) { v.tk.insuff = false; v.tk.fldCls = ''; v.tk.availH = '--';")
  swap('if (this.unsubLive) this.unsubLive(); }', 'if (this.unsubLive) this.unsubLive(); if (this.unsubWallet) this.unsubWallet(); if (this.unsubBack) this.unsubBack(); clearTimeout(this._lvT); }')
  // operator 2026-12-09: with a real wallet (not in demo), an action that needs the wallet (order,
  // hire, funds, close, TP/SL) switches to Demo Mode and continues there; owner-signed transactions
  // are a full-chain item. demoBegin comes from the Demo Mode patch (scripts/patches/demo.mjs).
  swap("guard(fn, why) { return (...a) => (this.cur().auth === 'guest' ? this.gate(() => fn(...a), why) : fn(...a)); }", "guard(fn, why) { return (...a) => { const c = this.cur(); if (c.auth === 'guest') return this.gate(() => fn(...a), why); if (c.realWallet && !c.demo) return this.toDemo(() => fn(...a)); return fn(...a); }; }\n  toDemo(fn) {\n    if (typeof demoBegin !== 'function') { this.toast('Demo mode is not available in this build.'); return; }\n    const go = () => demoBegin().then(() => { this.setState({ auth: 'in', demo: true }); this.toast('Demo mode, virtual USDC'); this.later(fn, 340); }).catch((e) => this.toast(String((e && e.message) || e)));\n    if (this.cur().sheet) this.closeSheet(go); else go();\n  }")
  // a real wallet's account is not read yet (that needs a plane session): its totals show --, not the
  // design's numbers or a zero that could be false
  swap('const total = s.hasAccount ? wallet + avail + posVal + agEq : 412.6;', 'const unread = !!s.realWallet && !s.demo; const total = s.hasAccount ? wallet + avail + posVal + agEq : unread ? NaN : 412.6;')
  swap('v.today = H(sUsd(posPnl * 0.37 + agPnl * 0.12)); v.allTime = H(sUsd(posPnl + agPnl));', "v.today = H(unread ? '--' : sUsd(posPnl * 0.37 + agPnl * 0.12)); v.allTime = H(unread ? '--' : sUsd(posPnl + agPnl));\n    v.todayCls = unread ? '' : tone(posPnl * 0.37 + agPnl * 0.12); v.allTimeCls = unread ? '' : tone(posPnl + agPnl);\n    v.sampleActivity = !unread;\n    v.me = s.realWallet ? { name: shortAddress(s.realWallet), ini: s.realWallet.charAt(0), addr: shortAddress(s.realWallet), seeker: false, sgtLine: '' } : { name: 'ken.skr', ini: 'K', addr: '7xKp\\u2026q9Zd', seeker: true, sgtLine: 'Seeker wallet. Holds a Seeker Genesis Token.' };")
  swap('const parts = s.hasAccount ? [wallet, avail, posVal, agEq] : [412.6, 0, 0, 0];', 'const parts = s.hasAccount ? [wallet, avail, posVal, agEq] : unread ? [NaN, NaN, NaN, NaN] : [412.6, 0, 0, 0];')
  swap('v.mPnl = H(sUsd(posPnl * 0.37 + agPnl * 0.12));', "v.mPnl = H(!!s.realWallet && !s.demo ? '--' : sUsd(posPnl * 0.37 + agPnl * 0.12));")
  // operator 2026-12-10 (smoothness): numbers are formatted without toLocaleString, which Hermes runs
  // through Java on Android and which took most of each refresh (same text, src/live/format.ts); and the
  // design's 1.6 s tick, which re-rendered every screen for its simulated prices, is gone (the market
  // layer re-renders on new data and every second where a countdown shows)
  swap("function fmt(n, dp) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }); }", "function fmt(n, dp) { return dp == null ? groupFixed(Number(n), 0, 3) : groupFixed(Number(n), dp, dp); }")
  range('    if (this.props.live !== false) {\n      this.iv = setInterval(() => {', '}, 1600);\n    }\n', '')
  // smoothness: new market data waits while the screen moves (src/live/hold.ts); navigation starts a hold
  swap('  setTab(t) { this.closeMini();', "  liveUpdate(m) {\n    const wait = liveHeldFor();\n    if (wait > 0) { this._lvPend = m; if (!this._lvT) this._lvT = setTimeout(() => { this._lvT = null; const p = this._lvPend; this._lvPend = null; if (p) this.liveUpdate(p); }, wait + 30); return; }\n    this.setState({ data: m.status, lv: m.version });\n  }\n  setTab(t) { holdLive(450); this.closeMini();")
  swap('  push(p, extra) {\n', '  push(p, extra) {\n    holdLive(450);\n')
  swap('  back() {\n', '  back() {\n    holdLive(450);\n')
  swap('  openSheet(name, extra) { ', '  openSheet(name, extra) { holdLive(450); ')
  swap('  closeSheet(after) {\n', '  closeSheet(after) {\n    holdLive(400);\n')
  swap('  openMini() { ', '  openMini() { holdLive(450); ')
  swap('  closeMini(after) {\n', '  closeMini(after) {\n    holdLive(400);\n')
  // operator 2026-12-10: Alerts are removed; the local fallback answers in text instead of an alert card
  range("if (/alert|notify|tell me when|ping me/.test(t)) {", "done: false };\n    }", "if (/alert|notify|tell me when|ping me/.test(t)) return { kind: 'text', text: 'Alerts are not in the app yet. I can answer questions about markets, draft orders and set up agents.' };")
  // operator 2026-12-10: swipe handlers for the sheet and the Sigma panel (the runtime's drag); a wallet
  // sheet waiting for the wallet stays (false tells the runtime to put it back)
  swap('    h.closeMini = () => this.closeMini();', "    h.closeMini = () => this.closeMini();\n    h.miniDown = () => { if (S().miniMax) this.setState({ miniMax: false }); else this.closeMini(); };\n    h.miniUp = () => { if (!S().miniMax) this.setState({ miniMax: true }); };\n    h.sheetSwipe = () => { const c = S(); if (c.sheet === 'wallet' && c.wallet === 'wait') return false; this.closeSheet(); return true; };")
  // operator 2026-12-10: dragging the margin slider (snaps to 0, 25, 50, 75, 100 % within 2 points) and the
  // leverage slider (whole steps up to the market's maximum)
  swap("    [0, 25, 50, 75, 100].forEach((p) => { h['pct_' + p] = () => this.setState({ marginStr: (Math.floor(this.avail(S()) * p) / 100).toFixed(2) }); });", "    [0, 25, 50, 75, 100].forEach((p) => { h['pct_' + p] = () => this.setState({ marginStr: (Math.floor(this.avail(S()) * p) / 100).toFixed(2) }); });\n    h.marginPct = (e) => { let p = num(e.target.value); [0, 25, 50, 75, 100].forEach((m) => { if (Math.abs(p - m) <= 2) p = m; }); this.setState({ marginStr: (Math.floor(this.avail(S()) * p) / 100).toFixed(2) }); };\n    h.levDrag = (e) => this.setState({ levDraft: Math.max(1, Math.min(MK[S().sym].max, Math.round(num(e.target.value)))) });")
  // operator 2026-12-10: mainnet agents take 10 to 20 USDC; in Demo Mode there is no maximum beyond the
  // demo USDC available (the web's demo plane has no 20 USDC ceiling either), the minimum stays 10
  // dApp Store review 2026-12-11: the deploy page's Available is the account's own free USDC plus its wallet's
  // USDC (the demo plane starts an agent from both, main account first), not the prototype's fixed 1,000 wallet
  swap(
    "const guestD = s.auth === 'guest'; const availUsd = guestD ? 0 : wallet + avail;",
    "const guestD = s.auth === 'guest'; const acctA = this.acctOn(s) ? accountView() : null;\n    const availUsd = guestD ? 0 : acctA ? (isFinite(acctA.wallet) ? acctA.wallet : 0) + (isFinite(acctA.avail) ? Math.max(0, this.avail(s)) : 0) : wallet + avail;",
  )
  swap("h['mp_' + p] = () => this.setState({ mAmt: (WALLET0 * p / 100).toFixed(2) });", "h['mp_' + p] = () => this.setState({ mAmt: (Math.floor((this._capA || AGENT_MAX) * p) / 100).toFixed(2) });")
  swap('const pctA = Math.max(0, Math.min(100, amt / AGENT_MAX * 100));', 'const capA = s.demo ? Math.max(AGENT_MIN, Math.floor(availUsd * 100) / 100) : AGENT_MAX; this._capA = capA;\n    const pctA = Math.max(0, Math.min(100, amt / capA * 100));')
  swap("if (amt > AGENT_MAX) err = 'Agents take at most ' + AGENT_MAX + ' USDC.';", "if (!s.demo && amt > AGENT_MAX) err = 'Agents take at most ' + AGENT_MAX + ' USDC.';")
  swap("maxT: AGENT_MAX.toFixed(2) + ' USDC',", "maxT: (s.demo ? fmt(capA, 2) : AGENT_MAX.toFixed(2)) + ' USDC',")
  swap('dis: !(amt >= AGENT_MIN && amt <= AGENT_MAX)', 'dis: !(amt >= AGENT_MIN && (s.demo || amt <= AGENT_MAX))')
  swap('p / 100 * AGENT_MAX * 100', 'p / 100 * (this._capA || AGENT_MAX) * 100')
  // operator 2026-12-10: the Android Back key steps back through the app (sheet, Sigma panel, page,
  // tab) and leaves only on a second press at the root, within 2 s
  swap('  setTab(t) {', `  hwBack() {
    const s = this.cur();
    if (s.sheet) { if (!(s.sheet === 'wallet' && s.wallet === 'wait')) this.closeSheet(); return true; }
    if (s.mini) { if (s.miniMax) this.setState({ miniMax: false }); else this.closeMini(); return true; }
    if (s.stack.length) { this.back(); return true; }
    if (s.tab === 'chat' && s.chatMode) { this.setState({ chatMode: null }); return true; }
    if (s.tab !== 'markets') { this.setTab('markets'); return true; }
    if (this._backAt && Date.now() - this._backAt < 2000) return false;
    this._backAt = Date.now(); this.toast('Press back again to exit'); return true;
  }
  setTab(t) {`)
  // Sigma chat (scripts/patches/sigma.mjs)
  code = sigmaLogic(code)
  // Demo Mode (scripts/patches/demo.mjs)
  code = demoLogic(code)
  // a running agent's read-only page (scripts/patches/runs.mjs)
  code = runsLogic(code)
  // every error a catch reports, and the wallet's own error at sign-in, toasts with the warning icon
  {
    const err = 'this.toast(String((e && e.message) || e))'
    if (!code.includes(err)) throw new Error('error toast anchor not found')
    code = code.split(err).join('this.toast(String((e && e.message) || e), true)')
    swap('else if (r.error) this.toast(r.error);', 'else if (r.error) this.toast(r.error, true);')
  }
  return code
}

function logicFile(name, srcName, src, compiled) {
  let code = compiled.logicSrc
  code = code.replace(new RegExp(String.fromCharCode(0x2014), 'g'), '--').replace(/\\u2014/g, '--')
  if (name === 'Main') {
    if (!code.includes("slipStr: '0.50'")) throw new Error('slippage default not found in the logic')
    code = code.replace("slipStr: '0.50'", "slipStr: '1.00'")
    code = liveLogic(code)
  }
  const defaults = {}
  for (const [k, spec] of Object.entries(compiled.dataProps)) if (!k.startsWith('$') && spec && 'default' in spec) defaults[k] = spec.default
  const classRe = /class\s+Component\s+extends\s+DCLogic\s*\{/
  if (!classRe.test(code)) throw new Error(`${srcName}: no DCLogic class`)
  code = code.replace(
    classRe,
    `export class ${name}Logic extends React.Component<any, any> {\n  static defaultProps = ${JSON.stringify(defaults)}\n  render() { return render${name}(${name === 'Main' ? 'dashNaN(this.renderVals())' : 'this.renderVals()'}) }\n`,
  )
  return `${header(srcName, sha(src))}// @ts-nocheck
/* eslint-disable */
import React from 'react'
import { render${name} } from './${name}View'
${name === 'Main' ? `import { onWalletAddress, shortAddress, walletSignIn, walletSignOut } from '../../live/wallet'\nimport { onHardwareBack, openLink } from '../../live/device'\nimport { groupFixed } from '../../live/format'\nimport { holdLive, liveHeldFor } from '../../live/hold'\nimport { bindMarketTable, dashNaN, liveAgeText, liveBasisStats, liveBook, liveBookRatio, liveErrorText, liveFundingRows, fundingAvgApr, liveRunAgent, liveRunCard, liveRunDeploy, liveRunning, liveRuns, tradeSymbols, liveMkt, marketRetry, secsToNextHour, subscribeMarket, wantMarket } from '../../live/market'\n` : ''}
${code}
`
}

// ---------------------------------------------------------------- main

mkdirSync(OUT, { recursive: true })

const appCss = read('app.css')
const main = compileDc('Main.dc.html', 'Main')
const qg = compileDc('QuickGuide.dc.html', 'QuickGuide')

// stylesheet: the design's CSS plus each file's helmet <style>
let rules = [...parseCss(appCss), ...parseCss(main.helmetCss), ...parseCss(qg.helmetCss)]
const icons = {}
const keptRules = []
for (const [sel, body] of rules) {
  const m = /--m:url\("([^"]+)"\)/.exec(body)
  const im = /\.(i-[a-z0-9]+)\s*$/.exec(sel)
  if (m && im) {
    const name = im[1]
    const url = m[1]
    const svg = decodeDataSvg(url)
    if (svg) icons[name] = svgElements(svg)
    else {
      const id = /([0-9a-f]{32})/.exec(url)?.[1]
      if (id && BLOBS[id]) icons[name] = { png: BLOBS[id] }
    }
    continue
  }
  let b = body
  if (sel === '.app' || sel === '.ph') b = b.replace(/width:412px;height:915px;/, 'flex:1;')
  keptRules.push([sel, b])
}
// operator-requested style overrides, after the design's own rules so they win
for (const r of CSS_OVERRIDES) keptRules.push(r)
indexClasses(keptRules)

// recompile now that class displays are known
const mainC = compileDc('Main.dc.html', 'Main')
const qgC = compileDc('QuickGuide.dc.html', 'QuickGuide')

writeFileSync(
  join(OUT, 'stylesheet.ts'),
  `${header('app.css', sha(appCss))}export const RULES: [string, string][] = ${JSON.stringify(keptRules, null, 0).replace(/\],\[/g, '],\n[')}\n`,
)

const iconLines = Object.entries(icons).map(([k, v]) => {
  if (v.png) return `  ${JSON.stringify(k)}: { png: require('../../../assets/proto/${v.png}'), els: [] },`
  return `  ${JSON.stringify(k)}: { els: ${JSON.stringify(v.els)}${v.sw ? `, sw: ${v.sw}` : ''} },`
})
writeFileSync(
  join(OUT, 'icons.ts'),
  `${header('app.css', sha(appCss))}type El = [string, ...string[]]\nexport const ICONS: Record<string, { els: El[]; sw?: number; png?: number }> = {\n${iconLines.join('\n')}\n}\n`,
)

const assetLines = Object.entries(BLOBS).map(([id, file]) =>
  file.endsWith('.svg') ? `  ${JSON.stringify(id)}: { svg: ${JSON.stringify(svgAsset(file))} },` : `  ${JSON.stringify(id)}: { png: require('../../../assets/proto/${file}') },`,
)
assetLines.push(`  seeker: { svg: ${JSON.stringify(svgAsset('seeker.svg'))} },`)
assetLines.push(`  petIdle: { png: require('../../../assets/proto/pet-idle.png') },`)
assetLines.push(`  petWait: { png: require('../../../assets/proto/pet-wait.png') },`)
writeFileSync(
  join(OUT, 'assets.ts'),
  `${header('assets/proto', '')}export const ASSETS: Record<string, { svg?: string; png?: number }> = {\n${assetLines.join('\n')}\n}\n`,
)

writeFileSync(join(OUT, 'MainView.tsx'), viewFile('Main', 'Main.dc.html', mainC.html, mainC))
writeFileSync(join(OUT, 'MainLogic.ts'), logicFile('Main', 'Main.dc.html', mainC.html, mainC))
writeFileSync(join(OUT, 'QuickGuideView.tsx'), viewFile('QuickGuide', 'QuickGuide.dc.html', qgC.html, qgC))
writeFileSync(join(OUT, 'QuickGuideLogic.ts'), logicFile('QuickGuide', 'QuickGuide.dc.html', qgC.html, qgC))
writeFileSync(
  join(OUT, 'ADAPTATIONS.md'),
  `# Adaptations on top of the Claude Design prototype\n\nArtifact version ${ARTIFACT_VERSION}. Generated by scripts/compile-design.mjs.\n\n| Change | Why |\n|---|---|\n${[...ADAPTATIONS, ...SIGMA_ADAPTATIONS, ...DEMO_ADAPTATIONS, ...RUNS_ADAPTATIONS].map(([a, b]) => `| ${a} | ${b} |`).join('\n')}\n`,
)

console.log(`rules ${keptRules.length}, icons ${Object.keys(icons).length}, assets ${Object.keys(BLOBS).length}`)
console.log(`Main view ${(viewFile('Main', 'Main.dc.html', mainC.html, mainC).length / 1024).toFixed(0)} KB, QuickGuide view ${(viewFile('QuickGuide', 'QuickGuide.dc.html', qgC.html, qgC).length / 1024).toFixed(0)} KB`)
if (unknownTags.size) console.log('unhandled tags:', [...unknownTags].join(', '))
