# Source: docs.4lpha.tech (BNB Chain edition, fetched 2026-12-07)

Raw article text extracted from the public docs site. Reference material only: the Solana knowledge library must adapt this to 4lpha on Solana (Phoenix perps only) and drop everything BNB, stocks, lending, LP.

## [Tutorials] TradFi in 4 minutes (id: tradfi-demo)

A four-minute demo of the TradFi agent and its four modes for tokenized US stocks.

This short demo walks through TradFi on 4lpha: choosing a mode, setting limits and following the agent after it is hired. 
 Watch the 4-minute TradFi demo Open on YouTube ↗ 
 Read TradFi: tokenized US stocks for how the modes work and Stock allowlist for which stocks each wallet can trade. 
 The video is illustrative. Actual prices, fills, fees and outcomes depend on the signed settings, the wallet used and execution conditions.

## [Tutorials] Grid Agent tutorial (id: tutorials)

Watch the Grid Agent strategy in action, from ladder levels to completed round trips.

This short walkthrough explains how the Grid Agent places paired buy and sell levels, waits for a full range crossing, and re-anchors the ladder for the next move. 
 Watch the Grid Agent tutorial Open on YouTube ↗ 
 The video is illustrative. Actual levels, timing, fees and outcomes depend on the signed settings, pool state and execution conditions.

## [Tutorials] LP Agent Tutorials (id: lp-tutorials)

Watch the LP Agent walkthrough for range management, rebalancing and liquidity operations.

This walkthrough introduces how the LP Agent manages a PancakeSwap V3 liquidity position, including range selection, fee compounding and rebalance decisions. 
 Watch the LP Agent tutorial Open on YouTube ↗ 
 The video is illustrative. Actual ranges, fees, timing and outcomes depend on pool state, signed settings and execution conditions.

## [Tutorials] Lending Agent Tutorials (id: lending-tutorials)

Watch the Lending Agent walkthrough for health monitoring and authorized rescue actions.

This walkthrough explains how the Lending Agent monitors an existing Venus position, evaluates health-factor risk and uses permitted wallet funds to improve the position when conditions allow. 
 Watch the Lending Agent tutorial Open on YouTube ↗ 
 The video is illustrative. Health factors, timing, available actions and outcomes depend on protocol state, signed settings and execution conditions.

## [Tutorials] Trading Agent Tutorials (id: trading-tutorials)

Watch the Trading Agent walkthrough for eligible-token selection, entries and managed exits.

This walkthrough explains how the Trading Agent evaluates eligible markets, sizes entries within signed limits and manages a position through its configured exit controls. 
 Watch the Trading Agent tutorial Open on YouTube ↗ 
 The video is illustrative. Market conditions, entries, exits, fees and outcomes depend on the signed settings and execution conditions.

## [Tutorials] TradFi Agent Tutorials (id: tradfi-tutorials)

Step-by-step walkthroughs for AI Trade, Schedule buy, Auto DCA and Smart Portfolio.

AI Trade How the AI Trade agent screens tokenized stocks, enters within your limits and manages exits. 
 Watch the AI Trade tutorial Open on YouTube ↗ 
 Guide: TradFi AI Trade . 
 Schedule buy How to buy a fixed USDT amount of one stock on a set frequency. 
 Watch the Schedule buy tutorial Open on YouTube ↗ 
 Guide: TradFi Schedule buy . 
 Auto DCA How Auto DCA opens a base order, adds at each price step down and takes profit on the average cost. 
 Watch the Auto DCA tutorial Open on YouTube ↗ 
 Guide: TradFi Auto DCA . 
 Smart Portfolio How to build a basket of 2 to 5 stocks and let the agent rebalance it back to target. 
 Watch the Smart Portfolio tutorial Open on YouTube ↗ 
 Guide: TradFi Smart Portfolio . 
 The videos are illustrative. Actual prices, fills, fees and outcomes depend on the signed settings, the wallet used and execution conditions.

## [Start here] Start with 4lpha Agent Marketplace (id: start)

Understand your agents. Know their permissions. Stay in control.

4lpha is a live BNB Chain agent marketplace for tokenized US stocks (TradFi), meme-token trading, grid strategies, liquidity management and lending-position protection. Every agent works inside limits you set before it starts, and you choose where its funds live: an Altana passkey wallet or, for TradFi agents, a Binance Agentic Wallet. 
 BNB CHAIN · 56 TRADFI · TOKENIZED US STOCKS ALTANA + BINANCE AGENTIC WALLET 
 Find the right agent 
 Your objective Agent Wallet Learn more 
 Let AI trade tokenized US stocks TradFi AI Trade scores tokenized stocks, enters within your limits and manages exits. Altana or Agentic Wallet AI Trade 
 Buy a stock on a fixed schedule TradFi Schedule buy buys a fixed USDT amount of one stock at a set frequency. Altana or Agentic Wallet Schedule buy 
 Average into a stock as it falls TradFi Auto DCA opens a base order, adds at each price step down and takes profit on the average cost. Altana or Agentic Wallet Auto DCA 
 Hold a rebalanced stock basket TradFi Smart Portfolio keeps 2 to 5 stocks at target weights. Altana or Agentic Wallet Smart Portfolio 
 Trade meme-market runners The Degen trading agent screens Four.meme and Flap runners within a pinned universe. Altana Crypto trading 
 Work a buy/sell range Grid agent uses concentrated-liquidity positions to implement grid levels. Altana Grid agents 
 Manage liquidity LP agent can rotate ranges, compound fees and act on protection thresholds. Altana Liquidity agents 
 Protect a lending position Venus guard can repay debt or supply permitted collateral when health deteriorates. Altana Lending agent 

 Every agent above can be hired from the browser today. TradFi has run on the public deployment since October 2, 2026 with the Altana passkey wallet, and since October 5, 2026 with the Binance Agentic Wallet as a second custody option. That is not a blanket production-launch clearance: specific validation gates are still open, and these docs name them. See Implementation status . 
 Start with the essentials Choose a wallet Altana passkey wallet or Binance Agentic Wallet: who holds custody and what each one allows. Compare the two wallets TradFi: tokenized stocks bStocks and Ondo tokens, USDT settlement, routing and the four TradFi modes. Explore TradFi Stock allowlist The 40 curated stocks, classified by wallet and by the modes that can trade them. See every stock Monitor & manage Pause, exit, revoke, sign out, and what a confirmed transaction actually means. Understand the controls Meet the Venus guard Health-factor monitoring, rescue actions and the limits of automation. Explore lending protection Fees & risks Why costs, slippage, issuer halts and execution delays matter to every strategy. Read before allocating Agent Skills & MCP Ask any AI assistant about 4lpha agents, bStocks and meme stocks, read-only. Install the skills bStock Desk A BNB Agent Studio agent that sells stock research through ERC-8183 jobs. Meet the desk 
 What these docs promise These articles describe implementation, not projected returns. They do not use marketplace sample PnL, user counts, win rates or pricing as evidence. Where an action has been verified historically, the relevant article identifies the scope of that evidence.

## [Start here] How 4lpha works (id: architecture)

Choose a strategy, choose a wallet, set clear limits and stay in control.

Choose an agent that fits your goal 4lpha offers agents for tokenized US stocks (TradFi), meme-token trading, grid strategies, liquidity management and lending-position protection. Each agent has a defined job, a set of settings you review, and limits on how it can act. The goal is automation with boundaries, not unrestricted trading. 
 Choose where the funds live Every agent acts from a wallet that belongs to you. The Altana passkey wallet works with every agent and enforces its limits on chain. TradFi agents can instead run from a Binance Agentic Wallet , an MPC wallet tied to your Binance account, whose limits you set in the Binance App. See Choose a wallet . 
 Set the rules before an agent starts You choose the strategy, budget, token or pool scope, and risk settings. Before the agent can act, you review and authorize the limits. The agent can work within those limits without asking you to approve every routine action, but it cannot expand its own scope because a model or market signal suggests it. 
 Keep control while it runs On Altana you can monitor the agent, pause new actions, close a position, or revoke the agent's permission with your passkey. On the Agentic Wallet the agent page is public and read-only, and you stop the agent by signing 4lpha out in the Binance App. A submitted action is not automatically a successful action: the activity view distinguishes work that is pending, completed, failed or still being checked. 
 Automation is not a guarantee. Prices, liquidity, fees, gas and execution timing can change the outcome. Read each strategy's limits and risks before allocating funds. Visit 4lpha.tech · Follow @4lpha_agent on X

## [Start here] Altana passkey wallet (id: altana)

A funding wallet, a passkey-controlled account and a limited agent key have different roles.

The browser wallet path The marketplace uses an Altana passkey wallet at a new wallet address . Your existing extension wallet can fund that address. The passkey authorizes owner actions; the agent receives limited session authority rather than your owner credential. Altana is the custody option for every 4lpha agent, including all four TradFi modes. Fund the wallet address only. The passkey-derived owner identity is an identifier, not a payable wallet. It must never be used as a deposit destination. 
 The operator's private-key path is different: it upgrades an existing EOA through EIP-7702. Historical results from that path do not prove that a browser can grant a session from an existing MetaMask address. 
 What a session grants Call permissions: a configured set of targets and function selectors. Token spend limits: finite allowances in the session's on-chain spend meter. Expiry: authority is limited in time. Every granted token needs its own permission and spend cap. A TradFi session grants at most 28 tokens , the largest grant measured to confirm reliably on chain; a crypto trading session grants at most 25. Some restrictions are enforced by 4lpha's call builders and policy checks, rather than by every on-chain call rule. For example, an approved selector alone does not validate every possible calldata argument. A session is a bounded delegation, not a proof that every permitted call is harmless. 
 How a grant becomes active The server prepares a provisioning intent and keeps the agent's private session key encrypted. The browser grants using the public session key. The server then compares observed grant permissions with the saved intent before marking the agent armed. If the evidence is missing or inconsistent, provisioning remains unresolved. 
 Hiring a TradFi agent on Altana Fund the passkey wallet with the USDT capital, plus BNB for the KeyStore registration fee and relay gas. Sign the hire with your passkey. Sign the on-chain session grant with your passkey. Only if you enable the optional CMC data budget: one more passkey action to set it up. A TradFi session lasts up to 7 days. An expired session can be renewed from the agent page, and the renewal re-binds the CMC data budget in the same step. 
 Funding and recovery Keep native BNB available for grant and execution costs as well as strategy capital. A daily session limit is permission to spend, not a wallet balance or money already allocated. Funding and recovery behavior must be checked against the custody path in use. Your reserve and holdings are recoverable with your passkey at any time; the agent's key cannot block that. Owner-key-only recovery has historical mainnet evidence on the operator path. Do not assume that result establishes passkey recovery on a second device.

## [Start here] Binance Agentic Wallet (id: agentic)

Run TradFi agents from a Binance MPC wallet that you pair once with the Binance App.

BINANCE AGENTIC WALLET TRADFI ONLY LIVE SINCE OCT 5, 2026 
 The Binance Agentic Wallet is a Binance MPC wallet tied to your Binance account. It has its own new address, the same on every EVM chain and separate from your main Binance Wallet. 4lpha never receives a private key. It holds an encrypted Binance sign-in session for your agent and acts through Binance's own agentic-wallet tooling, using only a fixed set of commands. 
 What 4lpha can and cannot do 4lpha can 4lpha cannot Quote and swap between USDT and a bStock on BNB Chain through Binance. Send or withdraw funds from the wallet. Read the wallet's status, settings and balances. Place or cancel limit orders. Pay for CMC market data with x402 from the wallet. Make arbitrary contract calls or use other Binance features. Commands outside that set are refused before they run. The Agentic Wallet supports the four TradFi modes only; Grid, LP, lending and crypto trading agents use Altana. 
 Connect and hire In the Deploy pop-up, choose Agentic Wallet and a term of 7 or 30 days. AI Trade also asks what to do at term end: sell all to USDT, or keep holdings. Pair in the Binance App. Scan the QR code with the Binance App within about five minutes and tap Confirm. The App then shows a 6-character code. Type it into 4lpha; 4lpha never displays it. You have five attempts. Fund the Agentic Wallet with USDT and BNB from any wallet, exchange or extension wallet. Binance checks. 4lpha reads your wallet settings and balances and lists every check with the exact fix. The hire must complete within 30 minutes of pairing. 
 Binance App settings each hire checks Check Requirement 
 Connection Connected. 
 Trade all tokens On. It was off by default on the wallets 4lpha measured. 
 Abnormal transaction handling AutoReject. 
 Max sign-in duration Long enough for the term. The term ends no later than one hour before your sign-in limit, and the check fails if that cuts more than a day off the term you chose. 
 Daily limit At least twice the agent's daily USDT cap: ten times the capital for AI Trade, twice the capital for Schedule buy. The check shows the exact figure. 
 x402 daily limit At least 0.50 USDT. Not needed for Schedule buy. 
 USDT balance At least the capital plus the CMC data budget. 
 BNB balance A gas reserve of 0.0004 BNB per expected swap, sized by mode. For AI Trade: (max open positions + 2) × 0.0004 BNB. 
 Sizing Capital at least max open positions × entry size. 
 4lpha re-reads these settings before every order and payment. If one stops passing, the agent enters a settings hold : no buys, sells or payments until a later read passes. 
 How a trade executes Each trade is a Binance market-order quote followed by a swap between USDT and the stock, executed by Binance's router 0xb300000b72DEAEb607a12d5f54773D1C19c7028d . Binance offers no minimum-output parameter, so 4lpha limits the submitted slippage to the room between Binance's quote and 4lpha's own minimum, then verifies the fill on chain. A fill below the minimum stops new entries for the rest of the term. Only one order or payment per wallet runs at a time. 
 Approvals outlive the agent. The first buy sets an unlimited USDT approval to Binance's router, and it stays after the agent ends; sells approve the exact amount. The first x402 payment also sets a Permit2 allowance, and an Earn deposit sets an unlimited USDT approval to Venus or Aave. 
 Term, sign-in and keep-alive Binance signs a session out after 48 hours without activity, and only one session per Agentic Wallet can be active. 4lpha keeps its session alive: AI Trade through its hourly CMC data calls, Smart Portfolio and Auto DCA with one 0.01 USDT CMC call after 12 idle hours (a 0.20 or 0.80 USDT budget for 7 or 30 days), and Schedule buy with a free read after 12 idle hours. New entries stop up to two hours before the term ends. An AI Trade agent set to sell all sells its positions in that window; Schedule buy, Auto DCA and Smart Portfolio keep their holdings. At the end, 4lpha signs itself out and verifies the sign-out. To continue, hire again with a new QR code. 
 Stopping an agent There is no pause, edit, top-up or Remove in 4lpha after an Agentic hire. To stop the agent, sign 4lpha out in the Binance App, or sign in to the wallet anywhere else. 4lpha checks the connection every five minutes and ends the agent after two disconnected readings, which can take up to about eight minutes. It then deletes the stored session and stops all trading and data payments. Your holdings stay in the wallet. Signing out also stops every exit. After the agent ends, no stop loss, take profit or term-end sale will run. Plan how you will manage any open positions before you sign out. 
 Public agent page Each Agentic agent has a public, read-only page at /agentic/<wallet address> , with no login. It shows status, settings, your Binance limits as last read, positions with transaction hashes, the last 50 runs including the model's entry and exit reasons, the CMC x402 log, the pinned stock list and the agent's ERC-8004 identity. Internal ids, the session and the pairing code are never shown. Anyone who knows the wallet address can open the page. 
 Identity and fees Each Agentic hire is registered as an ERC-8004 identity named Agentic Trade, Schedule, DCA or Portfolio Agent N by 4LPHA . 4lpha's minter registers it; you sign nothing. The page links it to 8004scan. Registration proves identity, not returns or execution authority. The Agentic lane charges no platform fee. You pay BNB gas from the wallet (about 0.00004 BNB per swap when measured) and, where the mode uses it, CMC data at 0.01 USDT per x402 call, paid to CMC's payee. AI Trade's CMC budget is 2 USDT for 7 days or 8 USDT for 30 days. 
 Earn on idle USDT Since October 6, 2026, an Agentic hire can opt in to Earn : while the agent waits, part of the idle USDT in the wallet is supplied to Venus or Aave v3, whichever shows the higher supply APY, and withdrawn when the strategy needs cash. It is offered for AI Trade, Schedule buy and Auto DCA with at least 5 max DCA orders; not for Smart Portfolio or meme paper trading. At most 60% of the capital is supplied, and only when at least 20 USDT is free above what the strategy needs. At most one deposit attempt per 24 hours, and no new deposit in the last 24 hours of the term. From two hours before the term ends, everything is withdrawn, and 4lpha does not sign out while funds are still supplied. The hire is refused if the wallet already supplies USDT to Venus or Aave, and it reserves an extra 0.0008 BNB for gas. Deposits set an unlimited USDT approval to Venus vUSDT or the Aave pool. At small sizes, interest can be below the gas it costs. The public agent page shows an Earn tab for these hires. 
 Meme-stock paper trading Since October 8, 2026, AI Trade on the Agentic Wallet offers a paper meme-stock strategy: meme tokens launched on Flap or Four.meme whose pair is quoted in a bStock. It is paper only: no swap and no payment is ever made. Candidates come from 4lpha's meme-stock shortlist each cycle; a paper trade is 10 to 50 USDT with 1 to 3 open, everything is closed at term end, and the decision log is public. Paper hires get no ERC-8004 identity. The project requires at least 50 closed paper trades over at least three days before considering live trading.

## [TradFi] Stock allowlist (id: stocks)

All 40 curated tokenized stocks, classified by wallet and by the TradFi modes that can trade them.

4lpha keeps a curated allowlist of tokenized stocks: 32 bStocks (tier A) and 8 Ondo tokens (tier B) . Every contract was verified on chain, and stocks were admitted by a measured venue rule: a PancakeSwap V3 pool of at least $10,000, or a Binance route within 0.5% of the reference price at $10,000. The latest revision, on October 4, 2026, added six bStocks (AAPLB, COHRB, CRDOB, GLWB, MUUB, PYPLB) by operator decision, because the Agentic Wallet removes the 28-token limit that an Altana session grant imposes. Each of the six was checked against the bStock issuer on chain; three exceed the 0.5% rule on one side. 
 How each wallet picks its stocks Mode Altana passkey wallet Binance Agentic Wallet 
 AI Trade bStocks and Ondo tokens with a DEX pool of at least $10,000 against USDT, USDC or WBNB. One token per underlying (bStock preferred); the deepest 28 are pinned. Every open, trading bStock: pooled stocks first, then RFQ-only stocks, up to 64. No Ondo. 
 Schedule buy One bStock with a $10,000 pool or a Binance quote in both directions at your buy amount. Same rule. 
 Auto DCA One of the 17 class A stocks. Same 17. 
 Smart Portfolio 2 to 5 of the 17 class A stocks. Same 17. 

 The allowlist is reviewed reference material, not a promise. The live universe is read from 4lpha's market-data plane when you hire. A stock is skipped while its issuer halts trading, while its data is stale, or when its pool no longer meets the venue rule. Pool classes below reflect the measurement of October 4, 2026; pool depth changes. 
 Class A: core 17 bStocks All four modes on both wallets. These are the only stocks for Auto DCA and Smart Portfolio, each on one pinned PancakeSwap V3 USDT pool. Token Company or fund Pool fee tier BNB Chain contract NVDAB NVIDIA (NVDA) 0.25% 0x02Fca66C1D1aFB4E2A7884261eB00F63598a7436 SPCXB SpaceX (SPCX) 0.25% 0xbe9D156892E55e7154BcD3cB0FEA677F9D3103E1 BABAB Alibaba (BABA) 0.25% 0x4eF9d3062c7F6ebA4AAE4990c5036598C6eff4ec TSLAB Tesla (TSLA) 0.25% 0x5b1910eAaD6450E50f816082Aa078C41F10C292f QQQB Invesco QQQ Trust (QQQ) 0.01% 0x205812CdBed920aFf76C6580abD681a46D11efc7 GOOGLB Alphabet (GOOGL) 0.25% 0x3F53De71c126BdaBAe20f9cD64848d317f6C3238 CRCLB Circle Internet Group (CRCL) 0.25% 0x80f3D493EBCe97e343c53D29a137942416B4ffC0 SKHYB SK Hynix (SKHY) 0.25% 0xCA750eF65f295BBECd685Abf54e82CAf297BDB61 METAB Meta Platforms (META) 0.25% 0x7425889FE94F9d693E8daefE88BCCed6AcFEf4c0 MSFTB Microsoft (MSFT) 0.25% 0x80106cb3EAD06659A5ad19DF39D9b4733863B9b0 TSMB TSMC (TSM) 0.25% 0xAB78b89B5bb00236Be0B4B20704cBfa04EfC711c SPYB SPDR S&P 500 ETF (SPY) (SPY) 0.01% 0x7138b48df7D98D7e3cc221BfE7192D0a178182D8 INTCB Intel (INTC) 0.25% 0xe614E2fc6C787035FF51f452e8E826Bfd32D5283 MSTRB Strategy (MSTR) 0.25% 0xE87afb3076AeB0f9B14E368DE8145ae6a2826A14 HOODB Robinhood (HOOD) 0.25% 0xA394dCEa3fd3847fD793afBFd163E2e3858B7c65 SOXLB Direxion Semiconductor Bull 3X (SOXL) 0.25% 0xd97d097a89113fa59b76c572E5b2Eb647E8eefaf SNDKB SanDisk (SNDK) 0.25% 0x3eE4dF61bd4F867E349BEaE8bFE07bc31b4850fb 
 Class B: other bStocks with a DEX pool AI Trade and Schedule buy on both wallets. Token Company or fund BNB Chain contract AAPLB Apple (AAPL) 0x431a3BEE82E2ca41e49895CbECE5bB0F76A89b7A MRVLB Marvell (MRVL) 0x16cd4fe7e8880ECc3ba222795229E20489fc2C76 MUB Micron Technology (MU) 0xcdf2f3e0fa43C47A6662a91C9E4a7C5f69762699 NOKB Nokia (NOK) 0x7c4d7a180D737Dd5A70d8065a90E6746a69C37EA SNXXB Tradr 2X Long SNDK ETF (SNXX) 0x9e82e3da8f1115B73d24bB24113ab836FfDAb6b6 TQQQB ProShares UltraPro QQQ (TQQQ) 0x462B5F13B7C7748279358962925c5De83BB9E598 
 Class C: RFQ-only bStocks These have no DEX pool deep enough to admit; they trade through Binance's RFQ route near the reference price at small sizes. Altana: Schedule buy only, because Altana AI Trade never admits a stock without a pool. Agentic Wallet: AI Trade and Schedule buy. Token Company or fund BNB Chain contract COHRB Coherent (COHR) 0x5131859a059B2446AbeeFe0f5d313b3c54Ff3D36 COINB Coinbase (COIN) 0x585BDE7C54ABB5cCD7791F923D6c2187635f3952 CRDOB Credo Technology (CRDO) 0x6E7D451F9D30327D32020f116Fa79C23B24E9c8D GLWB Corning (GLW) 0x740e075cBbEa22a082B9d6679e65e82767875b6A LITEB Lumentum (LITE) 0x64748BeA17b6D19e242ADf20425DE2440c656142 MUUB Direxion Daily MU Bull 2X (MUU) 0x0bB3fA77E0809f42948E435F04883C25415e8263 NBISB Nebius (NBIS) 0xE256BC2A4F5297F8ba6f043F180a46300eCbCbB1 PLTRB Palantir (PLTR) 0x0Ca5D51D0277Bd006fd9607d3E560785EBad8222 PYPLB PayPal (PYPL) 0x2806a561fC1F9259B2d54A281796Bde0D92762aE 
 Class D: Ondo tokens Altana AI Trade only , while the issuer session is open and the pool still measures at least $10,000. Only one token per underlying is pinned, so NVDAon is normally replaced by NVDAB. On the October 4, 2026 measurement, only SLVon still met the pool requirement. Ondo tokens are not supported on the Agentic Wallet . Token Company or fund BNB Chain contract BILIon Bilibili (BILI) 0x91fc7371d6dE682A1e8CFcB4EB7dA693312A03a4 DISon Disney (DIS) 0xeEe9eeE593cB8f7946260B4066CBa7907f40ACFa FXIon iShares China Large-Cap ETF (FXI) 0x9b8E987e6fEc8Cf1380C4dcA7071e2C7853AEEA1 GMEon GameStop (GME) 0xdABb9afF4cf02f26D2014e4cA9f94aC6fe6572a3 NVDAon NVIDIA (NVDA) 0xA9eE28C80f960B889dFbd1902055218cBa016F75 PDDon PDD Holdings (PDD) 0xF3e82EA164CB344B2b11Bad4c24b0Ea4F7BA4714 SLVon iShares Silver Trust (SLV) 0x8b872732b07be325a8803CDB480D9d20B6f8d11B SQQQon ProShares UltraPro Short QQQ (SQQQ) 0x17515B68378d86C38F394c666e79907dA05dcBA9 
 Beyond the allowlist The live bStocks universe follows the issuer's list, so it can include bStocks that are not curated here. On October 4, 2026 it held 50 open, trading bStocks: the 32 above plus ORCLB (with a pool) and 17 RFQ-only stocks: AAOIB, AMDB, ARMB, AVGOB, AXTIB, CBRSB, CRWVB, DRAMB, EWYB, IBMB, INTWB, KORUB, MVLLB, QCOMB, QNTB, RKLBB and WDCB. An Agentic AI Trade hire can pin these, and Altana AI Trade or Schedule buy can pick them up when they meet those modes' venue rules. The same issuer, halt, premium and route checks apply to every stock, curated or not.

## [Agents & strategies] Crypto trading agents (id: trading)

Trade meme-market runners within a pinned token universe and your signed limits.

What the worker does The trading worker processes exits before entries, filters candidates and asks the configured model to assess a bounded shortlist. It can make at most one new buy per agent cycle. Execution still passes through deterministic trading checks. Supported execution venues include Four.meme, PancakeSwap V2, PancakeSwap V3 and native-quote Flap markets. A venue being supported does not make every token on it eligible or sellable. 
 Presets on Deploy Preset Scope TradFi Tokenized US stocks, settled in USDT. See TradFi . Degen Runners under $1M market cap selected from Four.meme and Flap, quoted in BNB, up to 25 pinned tokens. Blue Chip became TradFi on September 17, 2026. Mid-Cap was retired from Deploy on September 25, 2026 and Sigma on October 5, 2026. Running Sigma agents still trade, exit and renew, and agents hired with a retired preset keep their original pinned universe. 
 The token universe is pinned At hire, the agent pins a universe of up to 25 tokens . Every token has its own permission and spend cap. The agent cannot autonomously add a newly launched token outside that grant, and a token needs the required sell authority before the worker can buy it. Instructions do not expand authority. Asking the agent to “buy anything trending” cannot widen a session. Changing the permitted universe requires a separately authorized lifecycle, not a model prompt. 
 How AI fits in The integration uses 0G Compute's router. The product offers Qwen3.7 Flash (the automatic default), OGM-1.0-35B-A3B, Qwen Flash, Qwen3.5 Flash, Qwen3 VL 30B, GLM-5.3 Flash and Qwen3.8 Flash. Primary and fallback models must differ; the fallback is used when the primary throws or returns an invalid response. Model responses use a closed schema and candidate indices. They cannot name arbitrary tokens, construct arbitrary transaction calls or bypass policy. Owner instructions and skill text are advisory inputs. 
 Evidence and availability Historical mainnet buy/sell evidence exists across the four supported venues. That does not validate every current worker behavior or guarantee current liquidity, eligibility or launch availability. Read the session review before authorizing an agent.

## [Agents & strategies] Trading settings & exits (id: trade-settings)

Set explicit boundaries around entry size, exposure and when a position should close.

This page covers the crypto (Degen) trading agent. TradFi AI Trade has its own settings and exit rules: see TradFi AI Trade . 
 Entry and exposure Owner-signed settings include entry size, maximum open positions, minimum and maximum market capitalization, slippage, gas priority and a no-reentry preference. Capital and native execution headroom are validated separately from the model's recommendation. 
 Exit controls The worker evaluates configured stop-loss, take-profit and maximum-hold rules, explicit exit requests and the break-even behavior. When take-profit or stop-loss is left unspecified, model-assisted exit decisions can be used by the worker. A threshold is not a guaranteed fill price. Price movement between observations and execution, slippage, unavailable quotes, token restrictions, insufficient headroom or an uncertain submission can prevent or delay an exit. 
 Degen preset and codec defaults Setting Degen preset Code default Entry size 0.01 BNB 0.002 BNB Capital 0.02 BNB Maximum open positions 4 3 Maximum market cap $1,000,000 No reentry Enabled Take profit / stop loss 60% / 35% 100% / 50% Maximum hold 480 minutes 2 hours Slippage 3% These are starting values, not a recommendation. Owner-signed values can differ. Read the actual review screen before authorizing a session. 
 Why an agent may wait No admissible candidate, no usable quote, a denied security check, missing sell authority, a model failure, a full position limit or insufficient native reserve can leave the worker idle. Waiting is a valid outcome, not necessarily a fault.

## [Agents & strategies] Grid agents (id: grid)

Use a paired PancakeSwap V3 grid to work buy and sell ranges around the market price.

How the current Grid Agent uses PancakeSwap V3 The current Grid Agent is a paired shift grid . It opens two narrow, single-sided PancakeSwap V3 positions around the current pool price: one buy level and one sell level . A V3 range holds one asset when price is outside it, then converts into the other asset as price moves fully through the range. This is concentrated liquidity, not a conventional exchange limit order. A touch is not enough to settle a grid level. The agent waits for a confirmed full crossing so that the range has actually converted, then re-anchors one or both grid levels from the fresh pool tick within the limits you signed. 
 Tick spacing sets the geometry Every PancakeSwap V3 pool has a fee tier and a matching tick spacing. The agent derives the gap and width from your preset, rounds both up to a valid multiple, and signs the resulting range boundaries. That prevents an invalid mint and ensures the displayed geometry is the geometry the agent can use. Pool fee tier Tick spacing What it means 0.01% 1 tick Finest available grid placement. 0.05% 10 ticks Each range boundary, gap and width is a multiple of 10. 0.25% 50 ticks Coarser placement; small requested gaps can round noticeably wider. 1% 200 ticks Widest placement increment. 
 30% deployed, 70% held ready The default shift setup deploys 30% of the whole budget , not 30% twice. It allocates 15% to the buy level and 15% to the sell level. The remaining 70% stays idle in the owner’s wallet as the two pool assets. That buffer is what lets a completed crossing re-anchor the next grid level without first liquidating the other live level. Whole budget = 100%
Buy level = 15%
Sell level = 15%
Total actively deployed = 30%
Idle two-asset buffer = 70% The buffer is not a segregated vault. It is held in the same owner wallet, so it is not partitioned from unrelated balances in that wallet. It is an operational reserve for the grid, not a guarantee of isolation or profit. 
 Best for The Grid Agent is best for two-way, range-bound markets where price moves back and forth through the active buy and sell levels. Consolidating markets and moderate volatility are good fits when the user wants live two-sided LP quotes around the current price and repeated buy → sell or sell → buy cycles. It is not ideal for a strong one-directional trend, very thin liquidity or ranges that are too narrow: inventory can become concentrated, adverse selection can increase, and gas, swap fees and slippage can outweigh the cycle edge. These are V3 range-order-like LP positions, not order-book quotes, and conversion can be partial. 
 Ideal assets Prioritise top, liquid assets and deep pools , subject to the supported-pool allowlist and measured pool economics at arm time. Good examples include WBNB/USDT, WBNB/USDC, WBNB/BTCB or WBTC, WBNB/WETH and WBNB/CAKE . The ticker alone is not enough: the pool needs reliable volume, sufficient depth and a healthy fee-to-gas edge. A famous or high-market-cap token with a thin pool is not automatically an ideal Grid Agent market. 
 When the grid moves In the marketplace default, drift-only moves are disabled: a normal re-anchor follows a completed crossing. Each move remains limited by the signed cadence, price-stop settings and available funds. Repeated moves, gas, swap fees, slippage and a sustained trend can make a grid lose money or leave it concentrated in the declining asset. Visit 4lpha.tech · Follow @4lpha_agent on X

## [Agents & strategies] Liquidity agents (id: lp)

Manage a PancakeSwap V3 liquidity position with explicit range and protection settings.

Core capabilities Open and import: create an eligible V3 position or bring a supported existing position into the management flow. Rotate: move liquidity when the configured range policy calls for a rebalance. Harvest and compound: collect fees and add liquidity when thresholds and execution checks permit. Protect and exit: act on configured take-profit, stop-loss or an owner's exit request. 
 Range selection and automation Pool discovery is advisory. Execution checks verify the permitted pool, range geometry, valuation inputs, slippage and available budget. The current marketplace LP work includes a worker-side AI range proposal; a proposal still has to satisfy the execution fence. Protection and rotation use durable observations. A process restart does not by itself erase the confirmation history, but observations must be sufficiently spaced and valid for the current settings. 
 What comes back on exit The exitToQuote setting defaults to true. Its conversion step is optional: if dust, impact, quote or other checks refuse that leg, the position can still close while the volatile token remains in the wallet. Expect more than one asset. An exit can return native BNB plus the quote asset; a skipped conversion can leave the non-quote asset as well. “Position closed” does not mean “everything converted to BNB.” 
 Current readiness The LP agent runs from the marketplace. Open, rotate, harvest and protect are all available, and the browser journey has its own detail page for positions, ranges and fees. The marketplace LP build was independently audited twice. The first audit returned DO NOT SHIP ; the re-audit on the same day returned SHIP-AFTER-FIXES , and its last open finding was closed by a follow-up test pass. That clearance covers the LP agent itself, not the project’s wider public-launch criteria.

## [Venus lending] Health factor & rescue logic (id: health)

A computed risk signal, validated against the protocol and acted on with confirmation.

What health factor means here 4lpha reconstructs health factor locally; it is not a health-factor value returned directly by Venus. It calculates both borrowing-power and liquidation-threshold bases and cross-checks the stored-balance calculations against the protocol's liquidity and borrowing-power answers. Health factor = weighted collateral value / debt value The applicable protocol factors and price basis matter. A value shown without its basis is incomplete. With no debt, the code represents health factor as null rather than inventing a finite number. 
 Trigger and target The owner chooses a trigger health factor and a target. The trigger determines when to consider a rescue; the target sizes an attempted improvement. The target is not a promised post-transaction result: market movement and available wallet funds can change the outcome. Read the account and markets at a finalized block. Validate protocol agreement and evaluate the health threshold. Require a prior qualifying durable observation under the same settings, with the required spacing and freshness. Select and size a permitted repay or supply action. Recheck execution conditions, submit and verify by observed effect. 
 Confirmation and urgent shortfall Ordinary threshold breaches require two qualifying observations. The default worker interval is 30 seconds, with a 15-second minimum configuration. It is a polling schedule, not a latency guarantee. An account already reporting protocol shortfall can bypass the normal two-observation wait. It is already liquidatable at that point; the worker reads finalized state and can lose the race to liquidation bots. The useful prevention window is above the liquidation boundary. 
 When the guard refuses Invalid oracle data, inconsistent protocol calculations, unreadable snapshots, a paused market, missing grant permissions, inadequate wallet funds, an uncertain prior submission or a paused agent can prevent action. A stale or unavailable observation is not a healthy reading.

## [Venus lending] Lending boundaries (id: lending-limits)

The guard reduces a specific risk; it does not remove liquidation risk or manage every lending action.

Native collateral is deliberately blocked The legacy vBNB redemption path uses a 2,300-gas native transfer that fails for the tested Altana EIP-7702 wallet. Supplying native BNB can therefore create collateral that this wallet cannot redeem through that path. 4lpha blocks native vBNB supply. The native mint permission was removed from the session template. Native debt repayment is a different action and remains distinct. This restriction must not be bypassed by a UI option. 
 What the guard does not do Open new borrows, recursively leverage or run a general yield optimizer. Automatically swap arbitrary wallet assets to source a repayment token. Convert a reward token into a different debt token. Guarantee redemption, liquidity availability or protection from liquidation. Continue rescuing a position while the agent is paused. 
 Operational dependencies A rescue requires wallet funds, native execution headroom, valid session permissions and reachable chain infrastructure. If the process is offline, there is no active monitoring. The current Venus worker requires exactly one worker per database; running multiple workers can race the rescue decision. 
 Reward claims have narrower evidence Prime claims and same-token claim-to-repay are implemented, but the recorded mainnet acceptance did not exercise those legs. Claim-to-repay is two submissions, so its admission check must account for both before spending on the first. Do not interpret implemented code or passing offline tests as a live reward-collection guarantee.

## [Guides & transparency] Monitor & manage your agent (id: controls)

Read the outcome, not just the activity label.

Read account and agent state Owner views report scoped agent state, balances and available execution evidence. A missing valuation or unavailable observation should appear as unavailable with a reason, not as zero or a fabricated performance number. The current owner read session lets the browser reuse authorized reads until the browser session ends, subject to a hard 24-hour server expiry. Browser session restoration may retain a session cookie, but it cannot extend that server expiry. Mutations still require their own owner authorization. Agentic Wallet agents have a public, read-only page instead, at /agentic/<wallet address> . My agents lists the Agentic wallets deployed from your browser, and you can observe any Agentic wallet by address. 
 Pause, exit and revoke on Altana Control What it means Pause 4lpha refuses further execution for the agent, including lending rescues. Positions remain exposed. Exit / close Attempts the strategy's supported position-closing flow. It can require multiple steps and can be delayed or refused. Revoke An owner-authorized on-chain removal of session authority. It is distinct from selling tokens or unwinding a position. Remove The supported marketplace lifecycle must finish its required steps and confirm session revocation before declaring removal complete. Renew Continues an agent whose session has expired, with a new grant. 
 What Remove does to TradFi holdings Mode On Remove AI Trade With open positions you choose: Sell all and remove sells every position to USDT and then revokes the key; Keep positions and remove sells nothing. After expiry, Remove only revokes. Schedule buy Revokes the key. The stock stays in the wallet. Auto DCA Pulls every resting order back to the wallet, sells nothing, then revokes the key. Smart Portfolio Revokes the key. The stocks stay in the wallet. 
 Stopping an Agentic Wallet agent An Agentic hire has no owner actions in 4lpha: no pause, edit, top-up or Remove. To stop it, sign 4lpha out in the Binance App, or sign in to the wallet anywhere else. The agent ends within about eight minutes, all trading and data payments stop, no further exits run, and holdings stay in the wallet. The operator's global halt or a per-agent pause can still refuse every action. See Binance Agentic Wallet . 
 The pause boundary Pause and global halt are server-side controls. They work while 4lpha is the executor of the session key. A leaked key does not have to obey a server-side pause. On Altana, the hard authority limits are on-chain permissions, spend caps, expiry and owner-authorized revocation. On the Agentic Wallet, they are the limits you set in the Binance App and your ability to sign 4lpha out. 
 Uncertain execution Do not treat a timeout as proof that a transaction failed. A pending or unknown journal item may need reconciliation. Re-submitting without resolving uncertainty can duplicate an action. A confirmed relay result alone also does not prove that session revocation has been observed on-chain.

## [Guides & transparency] Fees & risks (id: risks)

Automation changes how a strategy is operated. It does not make the strategy risk-free.

Costs to account for Session grants and execution consume funds. Strategy operations can incur gas or relay charges, venue fees, slippage and any applicable configured platform costs. A daily native spend meter may include execution overhead as well as capital-bearing calls, so available balance and remaining permission are different constraints. For TradFi, Auto DCA and Smart Portfolio charge no platform fee, and the platform fee for AI Trade and Schedule buy is currently set to zero. CMC market data costs 0.01 USDT per call when enabled. The Agentic lane pays gas in BNB from the Agentic Wallet and charges no platform fee. Small positions can be uneconomic to rebalance or compound. Historical relay samples describe specific transactions; they are not current fee quotes. 
 No published tariff inferred from mock data Marketplace design fixtures contain sample subscription prices, performance fees, PnL and user counts. Those are not a verified commercial schedule or performance history and are intentionally excluded from this documentation. 
 Strategy and infrastructure risks Trading: token restrictions, liquidity gaps, adverse selection and slippage. Grid and LP: inventory exposure, impermanent loss, out-of-range liquidity and repeated transaction costs. Lending: liquidation, oracle movement, protocol pauses and insufficient rescue funds. Shared dependencies: smart contracts, relay availability, RPC freshness, model availability and the security of the passkey origin. 
 Tokenized-stock risks Issuer dependency: a token follows its underlying through its issuer. An issuer halt makes the stock untradeable for the agent, and Ondo tokens stop trading outside their sessions. Premium and discount: the on-chain price can drift from the reference value. The 1.5% premium guard limits buys; it does not guarantee a fair exit. Thin or missing liquidity: RFQ-only stocks depend on Binance market makers. Measured routes were close to the reference at small sizes, but some stocks had no sell route at $50,000. Gaps: bStocks trade 24/7 while the underlying market is closed, so prices can jump at the US open, after earnings or over weekends. Leveraged and inverse funds: SOXLB, TQQQB, MUUB, SNXXB and SQQQon track leveraged or inverse daily returns and can lose value over time even when the underlying recovers. Thin evidence: RFQ-only stocks often have too few real bars for indicators, so AI Trade sees less evidence for them. 
 Agentic Wallet risks No on-chain session caps. Limits live in the Binance App and in 4lpha's checks, not in a smart-contract session. Lasting approvals. An unlimited USDT approval to Binance's router, a Permit2 allowance and, with Earn, an unlimited USDT approval to Venus or Aave remain after the agent ends. Earn adds protocol risk. Supplied USDT depends on Venus or Aave v3, and interest at small sizes can be below the gas it costs. No minimum output from Binance. 4lpha caps slippage and verifies every fill, but a fill can still land below its quote within that cap. Sign-out stops protection. Signing out, or signing in elsewhere, ends the agent; no stop loss or term-end sale runs afterwards. Public reasoning. The agent page shows the model's entry and exit reasons and the CMC data log to anyone with the wallet address. 
 Scans are not a guarantee The execution scan gate supports off, report and block modes, with report as its default. A reported flag does not universally block a trade. Candidate admission and other execution rules add their own checks, but neither an eligible list nor a scanner proves that a token is safe. 
 No guaranteed outcomes. Stop-losses do not guarantee a price, health-factor targets do not guarantee rescue, and historical mainnet checks do not establish future returns.

## [Guides & transparency] Implementation status (id: status)

What exists in code, what has historical chain evidence and what remains incomplete.

Snapshot: October 10, 2026 Area Evidence and scope 
 Wallet / session primitives Historical operator-path mainnet grant, execution, revoke and recovery evidence. Browser passkey custody is a distinct path. 
 TradFi on Altana Live on the public deployment since October 2, 2026, all four modes. Earlier mainnet proofs: first USDT-settled AI Trade entry (September 19), first guard-route Schedule buy (LITEB, September 23), first guard-route AI Trade round trip (September 24), first Auto DCA rounds (September 25) and first renewal of an expired session (September 30). Smart Portfolio has no recorded mainnet rebalance in the project findings yet. Each mode's final audit cleared it with residuals. 
 Binance Agentic Wallet Live since October 5, 2026 for AI Trade (including RFQ-only bStocks), Schedule buy, Auto DCA and Smart Portfolio. It was enabled by operator decision before all live acceptance gates had run; the x402 payment gate passed on October 3 and a live Auto DCA base buy committed on October 4. Audits shipped with residuals. 
 Agentic Earn Live since October 6, 2026, the day its live deposit and redeem gate on Venus and Aave v3 passed. Audit shipped with residuals. 
 Meme-stock paper trading Live since October 8, 2026, paper only: no swaps or payments. 
 Agent Skills and MCP server Five read-only skills and the public MCP server at 4lpha.tech/mcp; the data tools have been on since October 7, 2026. 
 bStock Desk (BNB Agent Studio) Live at desk.4lpha.tech, ERC-8004 #369195. Paid ERC-8183 jobs 56947, 56948 and 56950 delivered on chain; job 56948 used CMC data the desk bought over x402. 
 Crypto trading Four-venue execution evidence. Degen is the crypto preset on Deploy; Sigma and Mid-Cap are retired from Deploy. Not a blanket production-launch clearance. 
 Grid Execution machinery and historical arm evidence. Later modes have their own validation scope. 
 LP Live. Open, rotate, harvest and protect all run from the marketplace. The September 5 audit’s DO NOT SHIP verdict was superseded the same day by a re-audit of SHIP-AFTER-FIXES, whose last open finding was closed by a follow-up test pass. 
 Venus lending Live. The marketplace hire, arm, repay-on-behalf, retire and passkey-recovery journey runs on the public deployment. The operator runbook’s remaining live-money acceptance gates are not all signed off. 
 ERC-8004 identities TradFi hires register under per-mode categories (TradFi Trade, Schedule, DCA and Portfolio); Agentic hires under Agentic Trade, Schedule, DCA and Portfolio. 

 Feature flags are not launch evidence Passkey, hire, LP, Venus, marketplace trading, TradFi, Agentic Wallet and raw-execution surfaces have explicit configuration gates. Their shipped defaults and operator configuration must not be confused. The live states above come from the deployment configuration committed to the source repository; this docs build does not inspect private environment files. 
 Recording-only rules The TradFi entry-timing gate and robot exits (trailing stop and stale exit) run in log mode: they record what they would have done without acting. Pre-flight simulation and staged submission are active. 
 Public readiness remains separate The project records launch blockers and audit findings, including the external managed HTTP runtime issuer and custody/lifecycle validation. The in-process trading worker is a different execution path and does not call that issuer. A local working flow is not proof of readiness for unrestricted multi-user operation. 
 How to interpret evidence Implemented: a code path exists; it may be gated or incomplete at the product level. Offline validated: deterministic or mocked checks have run; this is not a live-chain result. Historical mainnet evidence: a specific action was recorded on-chain at a specific time. Production-ready: requires the current system's full launch criteria; these docs make no such blanket claim.

## [Guides & transparency] Frequently asked questions (id: faq)

Clear answers to the questions that matter before authorizing an agent.

Does 4lpha hold my owner key? No. On Altana, agents use limited session keys, encrypted at rest, and the wallet is controlled by your passkey. On the Agentic Wallet, 4lpha holds an encrypted Binance sign-in session, never a private key. The operator's private-key test path is not the product's custody or deployment model. 
 What is the difference between Altana and the Agentic Wallet? Altana is a passkey wallet whose agent limits are enforced on chain, with pause, revoke and Remove. The Agentic Wallet is a Binance MPC wallet tied to your Binance account, limited by the settings in your Binance App, available for TradFi only, and stopped by signing 4lpha out. See Choose a wallet . 
 Do funds stay in my existing wallet? No. The Altana path uses a new passkey wallet address, and the Agentic Wallet is a new address separate from your main Binance Wallet. You fund either one from your existing wallet. Assets used in LP or lending are then deployed into the relevant protocol position. 
 Which stocks can I trade? Tokenized US stocks from the curated allowlist of 32 bStocks and 8 Ondo tokens, subject to each mode's venue rules. Auto DCA and Smart Portfolio use a fixed list of 17. See the Stock allowlist . 
 Can 4lpha withdraw from my Agentic Wallet? No. The commands 4lpha may run cannot send or withdraw funds; they cover quotes, swaps between USDT and bStocks, wallet reads and x402 data payments. 
 How do I stop an Agentic Wallet agent? Sign 4lpha out in the Binance App, or sign in to the wallet anywhere else. The agent ends within about eight minutes. Holdings stay in the wallet and no further exits run. 
 Can I use 4lpha from my AI assistant? Yes, read-only. Install the 4lpha Agent Skills or add the MCP server at 4lpha.tech/mcp. They answer questions and return the Deploy link, but they cannot hire, sign or trade. See Agent Skills & MCP server . 
 Can I hire the lending agent today? Yes. The lending agent is enabled on the public deployment and the full browser journey is available: preview, hire, monitor, retire and passkey recovery. See Lending agent: Venus guard for how the guard is arranged and what it will not do. 
 Does pause withdraw my funds? No. Pause stops execution by 4lpha. It does not close positions, repay debt, withdraw assets or revoke on-chain authority. 
 Can the trading agent buy every new token? No. A crypto trading session universe is pinned at hire, with at most 25 permitted tokens; an Altana TradFi session, at most 28. Instructions cannot add authority for tokens outside that universe. 
 Does the lending guard prevent every liquidation? No. It requires timely data, a functioning worker, permitted actions and available funds. An already-liquidatable account can be liquidated before a finalized-state rescue lands. 
 Why is there no APY or win-rate promise? The repository's sample UI figures are not verified strategy performance. These docs only state behavior and evidence that can be traced to implementation or recorded findings. 
 Why is an action still pending? A relay or RPC timeout can leave submission uncertain. The journal holds that state for reconciliation; it must not be interpreted as a safe invitation to submit again.
